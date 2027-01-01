import type { FastifyInstance } from "fastify";
import { ok } from "../../common/response.js";
import { requireAdmin } from "../../common/middleware/auth.js";
import { query } from "../../database/pool.js";

function dateRange(qp: Record<string, any>) {
  return {
    from: qp.from ? String(qp.from) : new Date(Date.now() - 30 * 86400 * 1000).toISOString(),
    to: qp.to ? String(qp.to) : new Date().toISOString(),
  };
}

export async function adminReportRoutes(app: FastifyInstance) {
  app.get("/admin/reports/by-app", { preHandler: requireAdmin }, async (req, reply) => {
    const { from, to } = dateRange(req.query as Record<string, any>);
    const rows = await query(
      `SELECT a.code AS app_code, a.name AS app_name, p.app_version,
              count(*)::int AS total,
              count(*) FILTER (WHERE p.status = 'SUCCESS')::int AS success,
              count(*) FILTER (WHERE p.status IN ('FAILED','CANCELLED','EXPIRED'))::int AS failed,
              coalesce(sum(p.amount) FILTER (WHERE p.status = 'SUCCESS'), 0)::float8 AS success_amount
       FROM payments p JOIN apps a ON a.id = p.app_id
       WHERE p.created_at >= $1 AND p.created_at <= $2
       GROUP BY a.code, a.name, p.app_version
       ORDER BY total DESC`,
      [from, to],
    );
    return ok(req, reply, rows);
  });

  app.get("/admin/reports/by-gateway", { preHandler: requireAdmin }, async (req, reply) => {
    const { from, to } = dateRange(req.query as Record<string, any>);
    const rows = await query(
      `SELECT g.code AS gateway_code, g.name AS gateway_name,
              count(*)::int AS total,
              count(*) FILTER (WHERE p.status = 'SUCCESS')::int AS success,
              count(*) FILTER (WHERE p.status IN ('FAILED','CANCELLED','EXPIRED'))::int AS failed,
              coalesce(sum(p.amount) FILTER (WHERE p.status = 'SUCCESS'), 0)::float8 AS success_amount
       FROM payments p JOIN payment_gateways g ON g.id = p.gateway_id
       WHERE p.created_at >= $1 AND p.created_at <= $2
       GROUP BY g.code, g.name
       ORDER BY total DESC`,
      [from, to],
    );
    return ok(req, reply, rows);
  });

  app.get("/admin/reports/by-version", { preHandler: requireAdmin }, async (req, reply) => {
    const { from, to } = dateRange(req.query as Record<string, any>);
    const rows = await query(
      `SELECT p.app_version, a.code AS app_code,
              count(*)::int AS total,
              count(*) FILTER (WHERE p.status = 'SUCCESS')::int AS success,
              count(*) FILTER (WHERE p.status IN ('FAILED','CANCELLED','EXPIRED'))::int AS failed,
              coalesce(sum(p.amount) FILTER (WHERE p.status = 'SUCCESS'), 0)::float8 AS success_amount
       FROM payments p JOIN apps a ON a.id = p.app_id
       WHERE p.created_at >= $1 AND p.created_at <= $2
       GROUP BY p.app_version, a.code
       ORDER BY total DESC`,
      [from, to],
    );
    return ok(req, reply, rows);
  });
}
