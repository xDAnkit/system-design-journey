import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { ok, parse } from "../../common/response.js";
import { requireAdmin, requireAuth } from "../../common/middleware/auth.js";
import { AppError, notFound } from "../../common/errors.js";
import { queryOne, rawDb } from "../../database/pool.js";
import { toPaise } from "../../common/utils/breakup.js";
import { gatewayCreateRefund } from "../../gateway-client/gateway.client.js";
import { logAudit } from "../audit-logs/audit-logs.service.js";
import { gatewayById } from "../payment-gateways/payment-gateways.repository.js";
import type { PaymentRow } from "../payments/payments.service.js";

const createSchema = z.object({
  payment_id: z.coerce.number().int().positive(),
  amount: z.coerce.number().positive(),
  reason: z.string().optional(),
});

export async function refundRoutes(app: FastifyInstance) {
  app.post("/refunds", { preHandler: requireAdmin }, async (req, reply) => {
    const key = req.headers["idempotency-key"];
    if (!key || typeof key !== "string") {
      throw new AppError(400, "IDEMPOTENCY_KEY_REQUIRED", "Idempotency-Key header is required");
    }
    const body = parse(createSchema, req.body);
    const idemKey = `${req.user!.id}:${key}`;

    const existing = await queryOne(
      "SELECT * FROM refunds WHERE idempotency_key = $1",
      [idemKey],
    );
    if (existing) return ok(req, reply, existing);

    const payment = await queryOne<PaymentRow>("SELECT * FROM payments WHERE id = $1", [
      body.payment_id,
    ]);
    if (!payment) throw notFound("Payment");
    if (payment.status !== "SUCCESS") {
      throw new AppError(409, "REFUND_NOT_ALLOWED", "Only successful payments can be refunded");
    }
    const done = await queryOne<{ total: string }>(
      `SELECT COALESCE(SUM(amount), 0)::text AS total FROM refunds
       WHERE payment_id = $1 AND status IN ('INITIATED','PENDING','SUCCESS')`,
      [payment.id],
    );
    const remainingPaise = toPaise(payment.amount) - toPaise(done?.total ?? "0");
    if (toPaise(body.amount) <= 0 || toPaise(body.amount) > remainingPaise) {
      throw new AppError(400, "REFUND_AMOUNT_INVALID", "Refund amount is more than remaining amount");
    }

    const gateway = await gatewayById(payment.gateway_id);
    if (!gateway) throw notFound("Gateway");

    const refund = await queryOne(
      `INSERT INTO refunds (payment_id, amount, status, reason, idempotency_key)
       VALUES ($1,$2,'INITIATED',$3,$4) RETURNING *`,
      [payment.id, body.amount, body.reason ?? null, idemKey],
    );
    try {
      const result = await gatewayCreateRefund(gateway, {
        paymentId: payment.gateway_payment_id,
        amount: body.amount,
        reason: body.reason ?? "Merchant refund",
        reference: refund.id,
      });
      const updated = await queryOne(
        `UPDATE refunds SET status = 'SUCCESS', gateway_refund_id = $2, updated_at = now()
         WHERE id = $1 RETURNING *`,
        [refund.id, result?.refundId ?? null],
      );
      await logAudit({
        actor: `ADMIN:${req.user!.id}`,
        action: "REFUND_CREATED",
        entity: "refunds",
        entityId: refund.id,
        sourceIp: req.ip,
        newValue: { payment_id: payment.id, amount: body.amount },
      });
      return ok(req, reply, updated, undefined, 201);
    } catch (error) {
      await rawDb.query(
        `UPDATE refunds SET status = 'FAILED', updated_at = now() WHERE id = $1`,
        [refund.id],
      );
      throw error;
    }
  });

  app.get("/refunds/:id", { preHandler: requireAuth }, async (req, reply) => {
    const id = Number((req.params as any).id);
    const refund = await queryOne<any>(
      `SELECT r.*, p.user_id FROM refunds r JOIN payments p ON p.id = r.payment_id WHERE r.id = $1`,
      [id],
    );
    if (!refund) throw notFound("Refund");
    if (req.user!.role !== "ADMIN" && refund.user_id !== req.user!.id) {
      throw new AppError(403, "FORBIDDEN", "Refund belongs to another user");
    }
    delete refund.user_id;
    return ok(req, reply, refund);
  });
}
