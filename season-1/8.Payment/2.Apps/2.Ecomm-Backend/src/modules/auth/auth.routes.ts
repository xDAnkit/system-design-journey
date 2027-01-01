import type { FastifyInstance, FastifyRequest } from "fastify";
import { z } from "zod";
import { ok, parse } from "../../common/response.js";
import { requireAuth } from "../../common/middleware/auth.js";
import { userAgentInfo } from "../../common/middleware/app-context.js";
import { rateLimitAllowed } from "../../common/utils/rate-limit.js";
import { AppError } from "../../common/errors.js";
import { queryOne } from "../../database/pool.js";
import { login, logout, refresh } from "./auth.service.js";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const refreshSchema = z.object({ refresh_token: z.string().min(10) });

function sessionContext(req: FastifyRequest) {
  const ua = userAgentInfo(req);
  return {
    ip: req.ip,
    userAgent: ua.userAgent,
    browser: ua.browser,
    os: ua.os,
    platform: req.appCtx?.platform ?? "UNKNOWN",
    appId: req.appCtx?.appId ?? null,
    appVersion: req.appCtx?.appVersion ?? null,
    buildNumber: req.appCtx?.buildNumber ?? null,
  };
}

export async function authRoutes(app: FastifyInstance) {
  app.post("/auth/login", async (req, reply) => {
    const allowed = await rateLimitAllowed(`rl:login:${req.ip}`, 10, 900);
    if (!allowed) {
      throw new AppError(429, "RATE_LIMITED", "Too many login attempts, try later");
    }
    const body = parse(loginSchema, req.body);
    const data = await login(body.email, body.password, sessionContext(req));
    return ok(req, reply, data);
  });

  app.post("/auth/refresh", async (req, reply) => {
    const body = parse(refreshSchema, req.body);
    const data = await refresh(body.refresh_token);
    return ok(req, reply, data);
  });

  app.post(
    "/auth/logout",
    { preHandler: requireAuth },
    async (req, reply) => {
      const data = await logout(req.user!.jti);
      return ok(req, reply, data);
    },
  );

  app.get(
    "/users/me",
    { preHandler: requireAuth },
    async (req, reply) => {
      const user = await queryOne(
        `SELECT id, name, email, phone, role, last_login_ip, last_login_at, created_at
         FROM users WHERE id = $1`,
        [req.user!.id],
      );
      return ok(req, reply, user);
    },
  );
}
