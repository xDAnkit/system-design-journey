import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { ok, parse, pageParams, listMeta } from "../../common/response.js";
import { requireAdmin, requireAuth } from "../../common/middleware/auth.js";
import { notFound } from "../../common/errors.js";
import { query, queryOne } from "../../database/pool.js";
import { logAudit } from "../audit-logs/audit-logs.service.js";
import {
  activeGateways,
  adminGateway,
  createGateway,
  invalidateGatewayCache,
  publicGateway,
  updateGateway,
  type GatewayRow,
} from "./payment-gateways.repository.js";

const createSchema = z.object({
  code: z.string().min(2),
  name: z.string().min(2),
  icon_url: z.string().optional(),
  is_active: z.boolean().optional(),
  priority: z.number().int().optional(),
  mode: z.enum(["SANDBOX", "LIVE"]).optional(),
  api_base_url: z.string().url(),
  legacy_url: z.string().url().nullable().optional(),
  callback_url: z.string().url(),
  webhook_url: z.string().url(),
  return_url: z.string().url(),
  merchant_id: z.string().min(1),
  api_key: z.string().optional(),
  secret_key: z.string().optional(),
  webhook_secret: z.string().optional(),
  allowed_ips: z.array(z.string()).optional(),
  config: z.record(z.string(), z.any()).optional(),
});

const patchSchema = createSchema.partial().omit({ code: true });

export async function paymentGatewayRoutes(app: FastifyInstance) {
  app.get(
    "/payment-gateways/active",
    { preHandler: requireAuth },
    async (req, reply) => {
      const list = await activeGateways();
      return ok(req, reply, list);
    },
  );

  app.get(
    "/admin/payment-gateways",
    { preHandler: requireAdmin },
    async (req, reply) => {
      const qp = req.query as Record<string, any>;
      const { page, limit, offset } = pageParams(qp);
      const params: unknown[] = [];
      const where: string[] = [];
      if (qp.q) {
        params.push(`%${qp.q}%`);
        where.push(`(code ILIKE $${params.length} OR name ILIKE $${params.length})`);
      }
      if (qp.is_active !== undefined) {
        params.push(qp.is_active === "true" || qp.is_active === true);
        where.push(`is_active = $${params.length}`);
      }
      const clause = where.length ? `WHERE ${where.join(" AND ")}` : "";
      const total = await query(
        `SELECT count(*)::int AS total FROM payment_gateways ${clause}`,
        params,
      );
      const rows = await query<GatewayRow>(
        `SELECT * FROM payment_gateways ${clause}
         ORDER BY priority ASC, id ASC
         LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
        [...params, limit, offset],
      );
      return ok(
        req,
        reply,
        rows.map(adminGateway),
        listMeta(page, limit, total[0].total),
      );
    },
  );

  app.post(
    "/admin/payment-gateways",
    { preHandler: requireAdmin },
    async (req, reply) => {
      const body = parse(createSchema, req.body);
      const row = await createGateway(body);
      if (!row) throw new Error("Gateway insert failed");
      await invalidateGatewayCache(row.code, row.id);
      await logAudit({
        actor: `ADMIN:${req.user!.id}`,
        action: "GATEWAY_CREATED",
        entity: "payment_gateways",
        entityId: row.id,
        sourceIp: req.ip,
        newValue: adminGateway(row),
      });
      return ok(req, reply, adminGateway(row), undefined, 201);
    },
  );

  app.patch(
    "/admin/payment-gateways/:id",
    { preHandler: requireAdmin },
    async (req, reply) => {
      const id = Number((req.params as any).id);
      const body = parse(patchSchema, req.body);
      const old = await queryOne<GatewayRow>(
        "SELECT * FROM payment_gateways WHERE id = $1",
        [id],
      );
      if (!old) throw notFound("Gateway");
      const updated = await updateGateway(id, body);
      if (!updated) return ok(req, reply, adminGateway(old));
      await invalidateGatewayCache(updated.code, updated.id);
      await logAudit({
        actor: `ADMIN:${req.user!.id}`,
        action: "GATEWAY_UPDATED",
        entity: "payment_gateways",
        entityId: id,
        sourceIp: req.ip,
        oldValue: adminGateway(old),
        newValue: adminGateway(updated),
      });
      return ok(req, reply, adminGateway(updated));
    },
  );
}

export { publicGateway };
