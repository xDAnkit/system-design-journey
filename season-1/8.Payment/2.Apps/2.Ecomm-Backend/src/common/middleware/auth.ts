import type { FastifyReply, FastifyRequest } from "fastify";
import jwt from "jsonwebtoken";
import { env } from "../../config/env.js";
import { forbidden, unauthorized } from "../errors.js";
import { queryOne } from "../../database/pool.js";
import { cacheGet, cacheSet } from "../utils/redis.js";

type TokenPayload = { sub: string; email: string; role: string; jti: string };

export async function requireAuth(
  req: FastifyRequest,
  _reply: FastifyReply,
): Promise<void> {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) throw unauthorized("Bearer token missing");

  let payload: TokenPayload;
  try {
    payload = jwt.verify(
      header.slice("Bearer ".length),
      env.accessSecret,
    ) as TokenPayload;
  } catch {
    throw unauthorized("Token expired or invalid");
  }

  const sessionKey = `sess:${payload.jti}`;
  const cached = await cacheGet(sessionKey);
  if (cached !== "1") {
    const row = await queryOne(
      `SELECT id FROM user_sessions
       WHERE jti = $1 AND revoked_at IS NULL AND expires_at > now()`,
      [payload.jti],
    );
    if (!row) throw unauthorized("Session expired or revoked");
    await cacheSet(sessionKey, "1", env.accessTtlSec);
  }

  req.user = {
    id: Number(payload.sub),
    email: payload.email,
    role: payload.role,
    jti: payload.jti,
  };
}

export async function requireAdmin(
  req: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  await requireAuth(req, reply);
  if (req.user?.role !== "ADMIN") throw forbidden("Admin only");
}
