import type { FastifyInstance } from "fastify";
import { rawDb, query } from "../../database/pool.js";
import type { Db } from "../../common/types.js";
import { ok, pageParams, listMeta } from "../../common/response.js";
import { requireAdmin } from "../../common/middleware/auth.js";

export type AuditInput = {
  actor: string;
  action: string;
  entity: string;
  entityId?: string | number | null;
  sourceIp?: string | null;
  oldValue?: unknown;
  newValue?: unknown;
};

export async function logAudit(input: AuditInput, db: Db = rawDb) {
  await db.query(
    `INSERT INTO audit_logs (actor, action, entity, entity_id, source_ip, old_value, new_value)
     VALUES ($1,$2,$3,$4,$5,$6,$7)`,
    [
      input.actor,
      input.action,
      input.entity,
      input.entityId === undefined || input.entityId === null
        ? null
        : String(input.entityId),
      input.sourceIp ?? null,
      input.oldValue === undefined ? null : JSON.stringify(input.oldValue),
      input.newValue === undefined ? null : JSON.stringify(input.newValue),
    ],
  );
}

export async function auditLogRoutes(app: FastifyInstance) {
  app.get(
    "/admin/audit-logs",
    { preHandler: requireAdmin },
    async (req, reply) => {
      const qp = req.query as Record<string, any>;
      const { page, limit, offset } = pageParams(qp);
      const where: string[] = [];
      const params: unknown[] = [];
      const add = (sql: string, value: unknown) => {
        params.push(value);
        where.push(sql.replace("$?", `$${params.length}`));
      };
      if (qp.entity) add("entity = $?", qp.entity);
      if (qp.action) add("action = $?", qp.action);
      if (qp.actor) add("actor = $?", qp.actor);
      if (qp.from) add("created_at >= $?", qp.from);
      if (qp.to) add("created_at <= $?", qp.to);
      const clause = where.length ? `WHERE ${where.join(" AND ")}` : "";
      const total = await query(
        `SELECT count(*)::int AS total FROM audit_logs ${clause}`,
        params,
      );
      const rows = await query(
        `SELECT id, actor, action, entity, entity_id, source_ip, old_value,
                new_value, created_at
         FROM audit_logs ${clause}
         ORDER BY created_at DESC, id DESC
         LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
        [...params, limit, offset],
      );
      return ok(req, reply, rows, listMeta(page, limit, total[0].total));
    },
  );
}
