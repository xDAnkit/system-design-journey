import crypto from "node:crypto";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { AppError } from "../../common/errors.js";
import { env } from "../../config/env.js";
import { query, queryOne, rawDb } from "../../database/pool.js";
import { sha256 } from "../../common/utils/crypto.js";
import { cacheDel, cacheSet } from "../../common/utils/redis.js";
import { logActivity } from "../activity-logs/activity-logs.service.js";

export type UserRow = {
  id: number;
  name: string;
  email: string;
  phone: string;
  password_hash: string;
  role: string;
  last_login_ip: string | null;
  last_login_at: string | null;
};

export type SessionContext = {
  ip: string;
  userAgent: string;
  browser: string;
  os: string;
  platform: string;
  appId: number | null;
  appVersion: string | null;
  buildNumber: number | null;
};

function signAccess(user: UserRow, jti: string) {
  return jwt.sign(
    { sub: String(user.id), email: user.email, role: user.role, jti },
    env.accessSecret,
    { expiresIn: env.accessTtlSec },
  );
}

function signRefresh(user: UserRow, jti: string) {
  return jwt.sign({ sub: String(user.id), jti, type: "refresh" }, env.refreshSecret, {
    expiresIn: env.refreshTtlSec,
  });
}

export async function login(email: string, password: string, ctx: SessionContext) {
  const user = await queryOne<UserRow>(
    "SELECT * FROM users WHERE email = $1",
    [email.toLowerCase()],
  );
  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    throw new AppError(401, "INVALID_CREDENTIALS", "Email or password is wrong");
  }

  const jti = crypto.randomUUID();
  const refreshToken = signRefresh(user, jti);
  await rawDb.query(
    `INSERT INTO user_sessions (user_id, jti, refresh_token_hash, ip_address, user_agent, expires_at)
     VALUES ($1,$2,$3,$4,$5, now() + ($6 || ' seconds')::interval)`,
    [user.id, jti, sha256(refreshToken), ctx.ip, ctx.userAgent, String(env.refreshTtlSec)],
  );
  await rawDb.query(
    `UPDATE users SET last_login_ip = $2, last_login_at = now(), updated_at = now() WHERE id = $1`,
    [user.id, ctx.ip],
  );

  const accessToken = signAccess(user, jti);
  await cacheSet(`sess:${jti}`, "1", env.accessTtlSec);
  await logActivity({
    userId: user.id,
    appId: ctx.appId,
    appVersion: ctx.appVersion,
    buildNumber: ctx.buildNumber,
    action: "LOGIN",
    ipAddress: ctx.ip,
    deviceType: ctx.platform,
    browser: ctx.browser,
    os: ctx.os,
  });

  return {
    access_token: accessToken,
    refresh_token: refreshToken,
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
  };
}

export async function refresh(refreshToken: string) {
  let payload: { sub: string; jti: string; type?: string };
  try {
    payload = jwt.verify(refreshToken, env.refreshSecret) as typeof payload;
  } catch {
    throw new AppError(401, "UNAUTHORIZED", "Refresh token invalid or expired");
  }
  if (payload.type !== "refresh") {
    throw new AppError(401, "UNAUTHORIZED", "Wrong token type");
  }
  const session = await queryOne<{ id: number; user_id: number }>(
    `SELECT id, user_id FROM user_sessions
     WHERE jti = $1 AND refresh_token_hash = $2 AND revoked_at IS NULL AND expires_at > now()`,
    [payload.jti, sha256(refreshToken)],
  );
  if (!session) throw new AppError(401, "UNAUTHORIZED", "Session expired or revoked");

  const user = await queryOne<UserRow>("SELECT * FROM users WHERE id = $1", [
    session.user_id,
  ]);
  if (!user) throw new AppError(401, "UNAUTHORIZED", "User missing");

  const nextRefresh = signRefresh(user, payload.jti);
  await rawDb.query(
    `UPDATE user_sessions SET refresh_token_hash = $2, expires_at = now() + ($3 || ' seconds')::interval
     WHERE id = $1`,
    [session.id, sha256(nextRefresh), String(env.refreshTtlSec)],
  );
  const accessToken = signAccess(user, payload.jti);
  await cacheSet(`sess:${payload.jti}`, "1", env.accessTtlSec);
  return { access_token: accessToken, refresh_token: nextRefresh };
}

export async function logout(jti: string) {
  await query("UPDATE user_sessions SET revoked_at = now() WHERE jti = $1", [jti]);
  await cacheDel(`sess:${jti}`);
  return { logged_out: true };
}
