import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { ok, parse, pageParams, listMeta } from "../../common/response.js";
import { requireAuth, requireAdmin } from "../../common/middleware/auth.js";
import { AppError, notFound } from "../../common/errors.js";
import { query, queryOne } from "../../database/pool.js";
import {
  createPayment,
  getPaymentStatus,
  retryPayment,
  verifyReturn,
} from "./payments.service.js";

const metadataSchema = z.object({
  source: z.string().optional(),
  campaign: z.string().optional(),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
});

const createSchema = z.object({
  order_id: z.coerce.number().int().positive(),
  gateway_code: z.string().min(2).optional(),
  payment_method: z.string().min(2),
  return_url: z.string().optional(),
  metadata: metadataSchema.optional(),
});

const verifySchema = z.object({
  orderId: z.coerce.number().int().positive(),
  gatewayOrderId: z.string().min(1),
  gatewayPaymentId: z.string().min(1),
  amount: z.union([z.number(), z.string()]),
  status: z.string().min(1),
  checksum: z.string().min(8),
});

function requireIdempotencyKey(req: { headers: Record<string, any> }) {
  const key = req.headers["idempotency-key"];
  if (!key || typeof key !== "string") {
    throw new AppError(400, "IDEMPOTENCY_KEY_REQUIRED", "Idempotency-Key header is required");
  }
  return key;
}

export async function paymentRoutes(app: FastifyInstance) {
  app.post("/payments/create", { preHandler: requireAuth }, async (req, reply) => {
    const body = parse(createSchema, req.body);
    const idempotencyKey = requireIdempotencyKey(req);
    const data = await createPayment({
      user: req.user!,
      app: req.appCtx!,
      ip: req.ip,
      userAgent: String(req.headers["user-agent"] ?? ""),
      body,
      idempotencyKey,
    });
    return ok(req, reply, data);
  });

  app.get("/payments/:id/status", { preHandler: requireAuth }, async (req, reply) => {
    const id = Number((req.params as any).id);
    const data = await getPaymentStatus(id, req.user!);
    return ok(req, reply, data);
  });

  app.post("/payments/:id/retry", { preHandler: requireAuth }, async (req, reply) => {
    const id = Number((req.params as any).id);
    const key =
      typeof req.headers["idempotency-key"] === "string"
        ? (req.headers["idempotency-key"] as string)
        : `retry-${id}-${Date.now()}`;
    const data = await retryPayment(
      id,
      req.user!,
      req.appCtx!,
      req.ip,
      String(req.headers["user-agent"] ?? ""),
      key,
    );
    return ok(req, reply, data);
  });

  app.post("/payments/verify-return", async (req, reply) => {
    const body = parse(verifySchema, req.body);
    const data = await verifyReturn(body, req.ip);
    return ok(req, reply, data);
  });

  app.get("/admin/payments", { preHandler: requireAdmin }, async (req, reply) => {
    const qp = req.query as Record<string, any>;
    const { page, limit, offset } = pageParams(qp);
    const where: string[] = [];
    const params: unknown[] = [];
    const add = (sql: string, value: unknown) => {
      params.push(value);
      where.push(sql.replace("$?", `$${params.length}`));
    };
    if (qp.status) add("p.status = $?", String(qp.status).toUpperCase());
    if (qp.gateway) add("g.code = $?", String(qp.gateway).toUpperCase());
    if (qp.app) add("a.code = $?", String(qp.app).toUpperCase());
    if (qp.version) add("p.app_version = $?", qp.version);
    if (qp.from) add("p.created_at >= $?", qp.from);
    if (qp.to) add("p.created_at <= $?", qp.to);
    if (qp.q) {
      const text = String(qp.q).trim();
      const numeric = Number(text);
      params.push(`%${text}%`);
      const likeIndex = params.length;
      if (Number.isInteger(numeric) && numeric > 0) {
        params.push(numeric);
        where.push(
          `(p.id = $${params.length} OR p.order_id = $${params.length} OR p.gateway_payment_id ILIKE $${likeIndex} OR p.gateway_order_id ILIKE $${likeIndex})`,
        );
      } else {
        where.push(
          `(p.gateway_payment_id ILIKE $${likeIndex} OR p.gateway_order_id ILIKE $${likeIndex} OR p.idempotency_key ILIKE $${likeIndex})`,
        );
      }
    }
    const clause = where.length ? `WHERE ${where.join(" AND ")}` : "";
    const base = `FROM payments p
      JOIN payment_gateways g ON g.id = p.gateway_id
      JOIN apps a ON a.id = p.app_id
      JOIN users u ON u.id = p.user_id ${clause}`;
    const total = await query(`SELECT count(*)::int AS total ${base}`, params);
    const rows = await query(
      `SELECT p.id, p.order_id, p.amount::float8 AS amount, p.currency, p.status,
              p.payment_method, p.app_version, p.build_number, p.ip_address,
              p.region, p.city, p.device_type, p.gateway_payment_id,
              p.gateway_order_id, p.failure_code, p.failure_reason,
              p.created_at, p.updated_at,
              g.code AS gateway_code, g.name AS gateway_name,
              a.code AS app_code, a.name AS app_name,
              u.email AS user_email
       ${base}
       ORDER BY p.created_at DESC, p.id DESC
       LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
      [...params, limit, offset],
    );
    return ok(req, reply, rows, listMeta(page, limit, total[0].total));
  });

  app.get("/admin/payments/:id", { preHandler: requireAdmin }, async (req, reply) => {
    const id = Number((req.params as any).id);
    const payment = await queryOne(
      `SELECT p.*, p.amount::float8 AS amount,
              g.code AS gateway_code, g.name AS gateway_name,
              a.code AS app_code, a.name AS app_name,
              u.email AS user_email
       FROM payments p
       JOIN payment_gateways g ON g.id = p.gateway_id
       JOIN apps a ON a.id = p.app_id
       JOIN users u ON u.id = p.user_id
       WHERE p.id = $1`,
      [id],
    );
    if (!payment) throw notFound("Payment");
    const attempts = await query(
      `SELECT id, status, failure_code, failure_reason, ip_address, app_version, created_at
       FROM payment_attempts WHERE payment_id = $1 ORDER BY id`,
      [id],
    );
    const history = await query(
      `SELECT id, old_status, new_status, changed_by, reason, created_at
       FROM payment_status_history WHERE payment_id = $1 ORDER BY id`,
      [id],
    );
    const webhooks = await query(
      `SELECT id, event_type, gateway_payment_id, gateway_txn_id, signature_valid,
              source_ip, route, status, error_code, created_at
       FROM webhook_events WHERE payment_id = $1 ORDER BY id`,
      [id],
    );
    const activity = await query(
      `SELECT id, action, ip_address, region, device_type, app_version, build_number, created_at
       FROM user_activity_logs WHERE payment_id = $1 ORDER BY id`,
      [id],
    );
    return ok(req, reply, { payment, attempts, history, webhooks, activity });
  });
}
