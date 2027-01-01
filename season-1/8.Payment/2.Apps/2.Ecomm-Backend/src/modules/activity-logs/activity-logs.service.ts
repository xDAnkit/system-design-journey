import type { FastifyRequest } from "fastify";
import { rawDb, query } from "../../database/pool.js";
import type { Db } from "../../common/types.js";
import { lookupIp } from "../../common/utils/ip-lookup.js";
import { ok, pageParams, listMeta } from "../../common/response.js";
import { requireAdmin } from "../../common/middleware/auth.js";
import type { FastifyInstance } from "fastify";

export type ActivityInput = {
  userId: number;
  paymentId?: number | null;
  sessionId?: number | null;
  appId?: number | null;
  appVersion?: string | null;
  buildNumber?: number | null;
  action:
    | "LOGIN"
    | "PAYMENT_START"
    | "PAYMENT_SUCCESS"
    | "PAYMENT_FAILED"
    | "ORDER_VIEW"
    | "HISTORY_VIEW";
  ipAddress?: string | null;
  deviceType?: string | null;
  browser?: string | null;
  os?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  metadata?: unknown;
};

export async function logActivity(input: ActivityInput, db: Db = rawDb) {
  const loc = lookupIp(input.ipAddress ?? "");
  await db.query(
    `INSERT INTO user_activity_logs
      (user_id, payment_id, session_id, app_id, app_version, build_number, action,
       ip_address, hostname, region, city, country, device_type, browser, os,
       latitude, longitude, metadata)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18)`,
    [
      input.userId,
      input.paymentId ?? null,
      input.sessionId ?? null,
      input.appId ?? null,
      input.appVersion ?? null,
      input.buildNumber ?? null,
      input.action,
      input.ipAddress ?? null,
      loc.hostname,
      loc.region,
      loc.city,
      loc.country,
      input.deviceType ?? null,
      input.browser ?? null,
      input.os ?? null,
      input.latitude ?? null,
      input.longitude ?? null,
      JSON.stringify(input.metadata ?? {}),
    ],
  );
}

/** Logs from a request context, app fields come from validated headers. */
export async function logRequestActivity(
  req: FastifyRequest,
  input: Omit<ActivityInput, "appId" | "appVersion" | "buildNumber">,
) {
  await logActivity({
    ...input,
    appId: req.appCtx?.appId ?? null,
    appVersion: req.appCtx?.appVersion ?? null,
    buildNumber: req.appCtx?.buildNumber ?? null,
    deviceType: input.deviceType ?? req.appCtx?.platform ?? null,
  });
}

export async function activityLogRoutes(app: FastifyInstance) {
  app.get(
    "/admin/activity-logs",
    { preHandler: requireAdmin },
    async (req, reply) => {
      const queryParams = req.query as Record<string, any>;
      const { page, limit, offset } = pageParams(queryParams);
      const where: string[] = [];
      const params: unknown[] = [];
      const add = (sql: string, value: unknown) => {
        params.push(value);
        where.push(sql.replace("$?", `$${params.length}`));
      };
      if (queryParams.action) add("l.action = $?", queryParams.action);
      if (queryParams.user_id) add("l.user_id = $?", Number(queryParams.user_id));
      if (queryParams.app_code) add("a.code = $?", queryParams.app_code);
      if (queryParams.from) add("l.created_at >= $?", queryParams.from);
      if (queryParams.to) add("l.created_at <= $?", queryParams.to);
      const clause = where.length ? `WHERE ${where.join(" AND ")}` : "";

      const totalRow = await query(
        `SELECT count(*)::int AS total FROM user_activity_logs l
         LEFT JOIN apps a ON a.id = l.app_id ${clause}`,
        params,
      );
      const rows = await query(
        `SELECT l.id, l.user_id, u.email, l.payment_id, a.code AS app_code,
                l.app_version, l.build_number, l.action, l.ip_address, l.region,
                l.city, l.device_type, l.browser, l.os, l.latitude, l.longitude,
                l.metadata, l.created_at
         FROM user_activity_logs l
         JOIN users u ON u.id = l.user_id
         LEFT JOIN apps a ON a.id = l.app_id
         ${clause}
         ORDER BY l.created_at DESC, l.id DESC
         LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
        [...params, limit, offset],
      );
      return ok(req, reply, rows, listMeta(page, limit, totalRow[0].total));
    },
  );
}
