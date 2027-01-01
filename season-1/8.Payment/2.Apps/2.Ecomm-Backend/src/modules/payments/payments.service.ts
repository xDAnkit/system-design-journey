import { AppError, notFound } from "../../common/errors.js";
import { env } from "../../config/env.js";
import { rawDb, query, queryOne, tx } from "../../database/pool.js";
import type { AppCtx, Db, UserCtx } from "../../common/types.js";
import { toPaise } from "../../common/utils/breakup.js";
import { computeBreakup, breakupMatches } from "../../common/utils/breakup.js";
import { lookupIp } from "../../common/utils/ip-lookup.js";
import { acquireLock, cacheDel, cacheGet, cacheSet, releaseLock } from "../../common/utils/redis.js";
import { rateLimitAllowed } from "../../common/utils/rate-limit.js";
import { hmacHex, safeEqualHex, returnChecksum } from "../../common/utils/signature.js";
import {
  gatewayCreateOrder,
  gatewayOrderStatus,
  gatewayPaymentStatus,
} from "../../gateway-client/gateway.client.js";
import { logActivity } from "../activity-logs/activity-logs.service.js";
import { logAudit } from "../audit-logs/audit-logs.service.js";
import { notifyPaymentSuccess } from "../notifications/notifications.service.js";
import {
  gatewayByCode,
  gatewayById,
  gatewaySecrets,
  type GatewayRow,
} from "../payment-gateways/payment-gateways.repository.js";
import { queueManual, resolveReconciliation } from "../reconciliation/reconciliation.service.js";

export type PaymentRow = {
  id: number;
  order_id: number;
  user_id: number;
  gateway_id: number;
  app_id: number;
  app_version: string;
  build_number: number;
  amount: string;
  currency: string;
  payment_method: string;
  status: string;
  idempotency_key: string;
  gateway_order_id: string | null;
  gateway_payment_id: string | null;
  gateway_txn_id: string | null;
  checkout_url: string | null;
  return_url: string | null;
  metadata: Record<string, any>;
  ip_address: string | null;
  hostname: string | null;
  region: string | null;
  city: string | null;
  device_type: string | null;
  failure_code: string | null;
  failure_reason: string | null;
  next_inquiry_at: string | null;
  inquiry_attempts: number;
  created_at: string;
  updated_at: string;
};

const SEVEN_DAYS = 7 * 86400;

function gatewayStatusToPayment(status: string): string | null {
  if (status === "SUCCESS") return "SUCCESS";
  if (status === "FAILED") return "FAILED";
  if (status === "CANCELLED") return "CANCELLED";
  return null;
}

/**
 * One place for every payment status change.
 * Writes payment row, order status, history and attempt in the caller transaction.
 */
export async function applyTransition(
  db: Db,
  payment: PaymentRow,
  newStatus: string,
  changedBy: string,
  reason: string,
  patch: {
    gateway_payment_id?: string | null;
    gateway_txn_id?: string | null;
    failure_code?: string | null;
    failure_reason?: string | null;
    next_inquiry_at?: string | null;
    inquiry_attempts?: number;
  } = {},
): Promise<boolean> {
  const allowedFrom: Record<string, string[]> = {
    INITIATED: ["PENDING", "SUCCESS", "FAILED", "CANCELLED", "EXPIRED"],
    PENDING: ["SUCCESS", "FAILED", "CANCELLED", "EXPIRED"],
  };
  if (!(allowedFrom[payment.status] ?? []).includes(newStatus)) return false;

  const sets = ["status = $2", "updated_at = now()"];
  const params: unknown[] = [payment.id, newStatus];
  const add = (column: string, value: unknown) => {
    params.push(value);
    sets.push(`${column} = $${params.length}`);
  };
  if (patch.gateway_payment_id !== undefined) add("gateway_payment_id", patch.gateway_payment_id);
  if (patch.gateway_txn_id !== undefined) add("gateway_txn_id", patch.gateway_txn_id);
  if (newStatus === "SUCCESS") {
    add("failure_code", null);
    add("failure_reason", null);
    add("next_inquiry_at", null);
  } else {
    if (patch.failure_code !== undefined) add("failure_code", patch.failure_code);
    if (patch.failure_reason !== undefined) add("failure_reason", patch.failure_reason);
    if (patch.next_inquiry_at !== undefined) {
      add("next_inquiry_at", patch.next_inquiry_at);
    } else if (newStatus !== "PENDING" && newStatus !== "INITIATED") {
      sets.push("next_inquiry_at = NULL");
    }
  }
  if (patch.inquiry_attempts !== undefined) add("inquiry_attempts", patch.inquiry_attempts);

  await db.query(
    `UPDATE payments SET ${sets.join(", ")} WHERE id = $1`,
    params,
  );

  if (newStatus === "SUCCESS") {
    await db.query(
      `UPDATE orders SET status = 'PAID', updated_at = now() WHERE id = $1`,
      [payment.order_id],
    );
  }
  if (newStatus === "EXPIRED") {
    await db.query(
      `UPDATE payment_sessions SET status = 'EXPIRED' WHERE order_id = $1 AND user_id = $2 AND status = 'ACTIVE'`,
      [payment.order_id, payment.user_id],
    );
  }
  await db.query(
    `INSERT INTO payment_status_history (payment_id, old_status, new_status, changed_by, reason)
     VALUES ($1,$2,$3,$4,$5)`,
    [payment.id, payment.status, newStatus, changedBy, reason],
  );
  await db.query(
    `UPDATE payment_attempts
     SET status = $2,
         failure_code = COALESCE($3, failure_code),
         failure_reason = COALESCE($4, failure_reason)
     WHERE payment_id = $1 AND status IN ('INITIATED','PENDING')`,
    [payment.id, newStatus, patch.failure_code ?? null, patch.failure_reason ?? null],
  );
  return true;
}

async function logPaymentActivity(payment: PaymentRow, action: "PAYMENT_SUCCESS" | "PAYMENT_FAILED") {
  const session = await queryOne<{ id: number }>(
    `SELECT id FROM payment_sessions WHERE order_id = $1 AND user_id = $2 ORDER BY id DESC LIMIT 1`,
    [payment.order_id, payment.user_id],
  );
  await logActivity({
    userId: payment.user_id,
    paymentId: payment.id,
    sessionId: session?.id ?? null,
    appId: payment.app_id,
    appVersion: payment.app_version,
    buildNumber: payment.build_number,
    action,
    ipAddress: payment.ip_address,
    deviceType: payment.device_type,
    latitude: payment.metadata?.latitude ?? null,
    longitude: payment.metadata?.longitude ?? null,
  });
}

/** Runs after a transaction commits a terminal status. */
export async function afterStatusChange(paymentId: number) {
  const payment = await queryOne<PaymentRow>("SELECT * FROM payments WHERE id = $1", [paymentId]);
  if (!payment) return;
  await cacheDel(`status:${paymentId}`);
  if (payment.status === "SUCCESS") {
    await notifyPaymentSuccess(payment);
    await logPaymentActivity(payment, "PAYMENT_SUCCESS");
    await logAudit({
      actor: "SYSTEM",
      action: "PAYMENT_SUCCESS",
      entity: "payments",
      entityId: payment.id,
      sourceIp: payment.ip_address,
      newValue: { status: payment.status, amount: payment.amount },
    });
  } else if (payment.status === "FAILED") {
    await logPaymentActivity(payment, "PAYMENT_FAILED");
    await logAudit({
      actor: "SYSTEM",
      action: "PAYMENT_FAILED",
      entity: "payments",
      entityId: payment.id,
      sourceIp: payment.ip_address,
      newValue: { status: payment.status, failure_code: payment.failure_code },
    });
  } else if (payment.status === "CANCELLED" || payment.status === "EXPIRED") {
    await logAudit({
      actor: "SYSTEM",
      action: `PAYMENT_${payment.status}`,
      entity: "payments",
      entityId: payment.id,
      sourceIp: payment.ip_address,
      newValue: { status: payment.status },
    });
  }
}

export function paymentResponse(payment: PaymentRow, gateway?: GatewayRow | null) {
  return {
    payment_id: payment.id,
    order_id: payment.order_id,
    status: payment.status,
    amount: Number(payment.amount),
    currency: payment.currency,
    payment_method: payment.payment_method,
    gateway_code: gateway?.code ?? null,
    gateway_name: gateway?.name ?? null,
    checkout_url: payment.checkout_url,
    gateway_payment_id: payment.gateway_payment_id,
    failure_code: payment.failure_code,
    failure_reason: payment.failure_reason,
    created_at: payment.created_at,
  };
}

async function statusPayload(payment: PaymentRow) {
  const gateway = await gatewayById(payment.gateway_id);
  const order = await queryOne<{ status: string }>(
    "SELECT status FROM orders WHERE id = $1",
    [payment.order_id],
  );
  return { ...paymentResponse(payment, gateway), order_status: order?.status ?? null };
}

export type CreatePaymentInput = {
  user: Pick<UserCtx, "id" | "role">;
  app: AppCtx;
  ip: string;
  userAgent: string;
  body: {
    order_id: number;
    gateway_code?: string;
    payment_method: string;
    return_url?: string;
    metadata?: {
      source?: string;
      campaign?: string;
      latitude?: number;
      longitude?: number;
    };
  };
  idempotencyKey: string;
};

export async function createPayment(input: CreatePaymentInput) {
  const { body, user, app, idempotencyKey } = input;
  const allowed = await rateLimitAllowed(`rl:create:${user.id}`, 20, 60);
  if (!allowed) throw new AppError(429, "RATE_LIMITED", "Too many payment attempts");

  const idemKey = `${user.id}:${idempotencyKey}`;
  const cached = await cacheGet(`idem:${idemKey}`);
  if (cached) return JSON.parse(cached);

  const existing = await queryOne<PaymentRow>(
    "SELECT * FROM payments WHERE idempotency_key = $1",
    [idemKey],
  );
  if (existing) {
    const payload = await statusPayload(existing);
    await cacheSet(`idem:${idemKey}`, JSON.stringify(payload), SEVEN_DAYS);
    return payload;
  }

  const order = await queryOne<{
    id: number;
    user_id: number;
    total_amount: string;
    currency: string;
    status: string;
  }>("SELECT * FROM orders WHERE id = $1", [body.order_id]);
  if (!order) throw notFound("Order");
  if (order.user_id !== user.id) throw new AppError(403, "FORBIDDEN", "Order belongs to another user");
  if (order.status === "PAID") {
    throw new AppError(409, "PAYMENT_ALREADY_SUCCESS", "Order is already paid");
  }
  if (order.status !== "PENDING") {
    throw new AppError(409, "ORDER_NOT_PAYABLE", `Order status is ${order.status}`);
  }

  const items = await query<{
    price: string;
    quantity: number;
    delivery_charge: string;
    tax_amount: string;
  }>(
    "SELECT price, quantity, delivery_charge, tax_amount FROM order_items WHERE order_id = $1",
    [order.id],
  );
  if (!items.length || !breakupMatches(items, order.total_amount)) {
    throw new AppError(
      400,
      "ORDER_BREAKUP_MISMATCH",
      "Order total does not match items, delivery and tax",
    );
  }
  const breakup = computeBreakup(items);

  const chosen = body.gateway_code
    ? await gatewayByCode(body.gateway_code.toUpperCase())
    : await queryOne<GatewayRow>(
        "SELECT * FROM payment_gateways WHERE is_active = true ORDER BY priority ASC, id ASC LIMIT 1",
      );
  if (!chosen || !chosen.is_active) {
    throw new AppError(409, "GATEWAY_UNAVAILABLE", "Selected gateway is not available");
  }

  const orderLockKey = `lock:order:${order.id}`;
  const locked = await acquireLock(orderLockKey, 15);
  if (!locked) {
    throw new AppError(409, "PAYMENT_IN_PROGRESS", "A payment for this order is already in progress");
  }

  try {
    const loc = lookupIp(input.ip);
    const meta = body.metadata ?? {};
    const lat = Number.isFinite(meta.latitude) ? meta.latitude : null;
    const lng = Number.isFinite(meta.longitude) ? meta.longitude : null;

    let payment: PaymentRow;
    try {
      payment = await tx(async (client) => {
        const session = (
          await client.query(
            `INSERT INTO payment_sessions
              (order_id, user_id, app_id, app_version, build_number, ip_address, hostname,
               region, city, country, device_type, browser, os, user_agent, latitude,
               longitude, status, expires_at)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,'ACTIVE',
                     now() + ($17 || ' seconds')::interval)
             RETURNING id`,
            [
              order.id,
              user.id,
              app.appId,
              app.appVersion,
              app.buildNumber,
              input.ip,
              loc.hostname,
              loc.region,
              loc.city,
              loc.country,
              app.platform,
              "Web",
              "Unknown",
              input.userAgent,
              lat,
              lng,
              String(env.sessionTtlSec),
            ],
          )
        ).rows[0];

        const paymentRow = (
          await client.query(
            `INSERT INTO payments
              (order_id, user_id, gateway_id, app_id, app_version, build_number, amount,
               currency, payment_method, status, idempotency_key, return_url, metadata,
               ip_address, hostname, region, city, device_type)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,'INITIATED',$10,$11,$12,$13,$14,$15,$16,$17)
             RETURNING *`,
            [
              order.id,
              user.id,
              chosen!.id,
              app.appId,
              app.appVersion,
              app.buildNumber,
              order.total_amount,
              order.currency,
              body.payment_method,
              idemKey,
              body.return_url ?? chosen!.return_url,
              JSON.stringify({ ...meta, payment_session_id: session.id }),
              input.ip,
              loc.hostname,
              loc.region,
              loc.city,
              app.platform,
            ],
          )
        ).rows[0] as PaymentRow;

        await client.query(
          `INSERT INTO payment_attempts (payment_id, gateway_id, app_id, app_version, status, ip_address)
           VALUES ($1,$2,$3,$4,'INITIATED',$5)`,
          [paymentRow.id, chosen!.id, app.appId, app.appVersion, input.ip],
        );
        await client.query(
          `INSERT INTO payment_status_history (payment_id, old_status, new_status, changed_by, reason)
           VALUES ($1,NULL,'INITIATED','SYSTEM','Payment created')`,
          [paymentRow.id],
        );
        return paymentRow;
      });
    } catch (error) {
      if ((error as any).code === "23505") {
        throw new AppError(409, "PAYMENT_IN_PROGRESS", "A payment for this order is already in progress");
      }
      throw error;
    }

    let gatewayOrderId: string | null = null;
    let checkoutUrl: string | null = null;
    try {
      const created = await gatewayCreateOrder(chosen, {
        orderId: order.id,
        reference: payment.id,
        amount: Number(order.total_amount),
        currency: order.currency,
        paymentMethod: body.payment_method,
        callbackUrl: chosen.callback_url,
        webhookUrl: chosen.webhook_url,
        legacyWebhookUrl: chosen.legacy_url,
        breakup,
      });
      gatewayOrderId = created.gatewayOrderId;
      checkoutUrl = created.checkoutUrl;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Gateway order failed";
      await tx(async (client) => {
        const fresh = (
          await client.query("SELECT * FROM payments WHERE id = $1 FOR UPDATE", [payment.id])
        ).rows[0] as PaymentRow;
        await applyTransition(client, fresh, "FAILED", "SYSTEM", "Gateway order creation failed", {
          failure_code: "GATEWAY_ERROR",
          failure_reason: message,
        });
      });
      await logAudit({
        actor: `USER:${user.id}`,
        action: "PAYMENT_GATEWAY_ERROR",
        entity: "payments",
        entityId: payment.id,
        sourceIp: input.ip,
        newValue: { gateway: chosen.code, error: message },
      });
      throw error;
    }

    const nextAtMs = Math.round(env.inquiryBaseMs);
    const updated = await tx(async (client) => {
      await client.query(
        `UPDATE payments
         SET status = 'PENDING', gateway_order_id = $2, checkout_url = $3,
             next_inquiry_at = now() + ($4 || ' milliseconds')::interval, updated_at = now()
         WHERE id = $1`,
        [payment.id, gatewayOrderId, checkoutUrl, String(nextAtMs)],
      );
      await client.query(
        `INSERT INTO payment_status_history (payment_id, old_status, new_status, changed_by, reason)
         VALUES ($1,'INITIATED','PENDING','SYSTEM','Gateway order created')`,
        [payment.id],
      );
      await client.query(
        `UPDATE payment_attempts SET status = 'PENDING' WHERE payment_id = $1`,
        [payment.id],
      );
      return (await client.query("SELECT * FROM payments WHERE id = $1", [payment.id]))
        .rows[0] as PaymentRow;
    });

    await logActivity({
      userId: user.id,
      paymentId: payment.id,
      sessionId: payment.metadata?.payment_session_id ?? null,
      appId: app.appId,
      appVersion: app.appVersion,
      buildNumber: app.buildNumber,
      action: "PAYMENT_START",
      ipAddress: input.ip,
      deviceType: app.platform,
      latitude: lat,
      longitude: lng,
      metadata: { gateway: chosen.code, method: body.payment_method },
    });
    await logAudit({
      actor: `USER:${user.id}`,
      action: "PAYMENT_CREATED",
      entity: "payments",
      entityId: payment.id,
      sourceIp: input.ip,
      newValue: { order_id: order.id, amount: order.total_amount, gateway: chosen.code },
    });

    const payload = await statusPayload(updated);
    await cacheSet(`idem:${idemKey}`, JSON.stringify(payload), SEVEN_DAYS);
    return payload;
  } finally {
    await releaseLock(orderLockKey);
  }
}

export async function getPaymentStatus(paymentId: number, user: Pick<UserCtx, "id" | "role">) {
  const cacheKey = `status:${paymentId}`;
  const cached = await cacheGet(cacheKey);
  if (cached) {
    const parsed = JSON.parse(cached) as { user_id: number; payload: unknown };
    if (user.role === "ADMIN" || parsed.user_id === user.id) return parsed.payload;
  }
  const payment = await queryOne<PaymentRow>("SELECT * FROM payments WHERE id = $1", [paymentId]);
  if (!payment) throw notFound("Payment");
  if (user.role !== "ADMIN" && payment.user_id !== user.id) {
    throw new AppError(403, "FORBIDDEN", "Payment belongs to another user");
  }
  const payload = await statusPayload(payment);
  await cacheSet(cacheKey, JSON.stringify({ user_id: payment.user_id, payload }), 3);
  return payload;
}

export async function retryPayment(
  paymentId: number,
  user: Pick<UserCtx, "id" | "role">,
  app: AppCtx,
  ip: string,
  userAgent: string,
  idempotencyKey: string,
) {
  const payment = await queryOne<PaymentRow>("SELECT * FROM payments WHERE id = $1", [paymentId]);
  if (!payment) throw notFound("Payment");
  if (user.role !== "ADMIN" && payment.user_id !== user.id) {
    throw new AppError(403, "FORBIDDEN", "Payment belongs to another user");
  }
  if (!["FAILED", "CANCELLED", "EXPIRED"].includes(payment.status)) {
    throw new AppError(409, "PAYMENT_NOT_RETRYABLE", `Payment is ${payment.status}`);
  }
  const order = await queryOne<{ status: string }>(
    "SELECT status FROM orders WHERE id = $1",
    [payment.order_id],
  );
  if (order?.status === "PAID") {
    throw new AppError(409, "PAYMENT_ALREADY_SUCCESS", "Order is already paid");
  }
  const gateway = await gatewayById(payment.gateway_id);
  if (!gateway) throw new AppError(409, "GATEWAY_UNAVAILABLE", "Gateway missing");

  await logAudit({
    actor: `USER:${user.id}`,
    action: "PAYMENT_RETRY",
    entity: "payments",
    entityId: payment.id,
    sourceIp: ip,
    newValue: { gateway: gateway.code },
  });

  return createPayment({
    user,
    app,
    ip,
    userAgent,
    body: {
      order_id: payment.order_id,
      gateway_code: gateway.code,
      payment_method: payment.payment_method,
      return_url: payment.return_url ?? undefined,
      metadata: payment.metadata ?? {},
    },
    idempotencyKey,
  });
}

export async function verifyReturn(
  body: {
    orderId: number;
    gatewayOrderId: string;
    gatewayPaymentId: string;
    amount: number | string;
    status: string;
    checksum: string;
  },
  ip: string,
) {
  const candidates = await query<PaymentRow>(
    "SELECT * FROM payments WHERE gateway_order_id = $1 ORDER BY id DESC",
    [body.gatewayOrderId],
  );
  if (!candidates.length) throw notFound("Payment");
  // A gateway restart can reuse the same gateway_order_id on a new row.
  // Prefer the row that belongs to the order sent in the payload.
  const payment =
    candidates.find((row) => row.order_id === Number(body.orderId)) ?? candidates[0];
  const gateway = await gatewayById(payment.gateway_id);
  if (!gateway) throw notFound("Gateway");
  const secret = gatewaySecrets(gateway).secretKey;
  const expected = returnChecksum(secret, body);
  if (!safeEqualHex(expected, body.checksum)) {
    await logAudit({
      actor: "SYSTEM",
      action: "RETURN_CHECKSUM_FAILED",
      entity: "payments",
      entityId: payment.id,
      sourceIp: ip,
      newValue: { gatewayOrderId: body.gatewayOrderId },
    });
    throw new AppError(401, "RETURN_CHECKSUM_INVALID", "Return checksum is not valid");
  }
  if (Number(body.orderId) !== payment.order_id) {
    await logAudit({
      actor: "SYSTEM",
      action: "RETURN_ORDER_MISMATCH",
      entity: "payments",
      entityId: payment.id,
      sourceIp: ip,
      newValue: { payload_order: body.orderId, payment_order: payment.order_id },
    });
    throw new AppError(400, "RETURN_AMOUNT_MISMATCH", "Order does not match payment");
  }
  if (toPaise(body.amount) !== toPaise(payment.amount)) {
    await logAudit({
      actor: "SYSTEM",
      action: "RETURN_AMOUNT_MISMATCH",
      entity: "payments",
      entityId: payment.id,
      sourceIp: ip,
      newValue: { payload_amount: body.amount, payment_amount: payment.amount },
    });
    throw new AppError(400, "RETURN_AMOUNT_MISMATCH", "Amount does not match payment");
  }
  await logAudit({
    actor: "SYSTEM",
    action: "RETURN_VERIFIED",
    entity: "payments",
    entityId: payment.id,
    sourceIp: ip,
    newValue: { gatewayPaymentId: body.gatewayPaymentId },
  });

  if (payment.status === "INITIATED" || payment.status === "PENDING") {
    await inquiryPayment(payment);
  }
  const fresh = await queryOne<PaymentRow>("SELECT * FROM payments WHERE id = $1", [payment.id]);
  if (!fresh) throw notFound("Payment");
  return { ...(await statusPayload(fresh)), verified: true };
}

/**
 * Asks the gateway status API for the real state.
 * Terminal states are applied here. Pending states schedule the next try with
 * exponential backoff and jitter, then move to the reconciliation queue.
 */
export async function inquiryPayment(payment: PaymentRow) {
  const gateway = await gatewayById(payment.gateway_id);
  if (!gateway || !payment.gateway_order_id) return "PENDING";

  let result: any = null;
  try {
    result = payment.gateway_payment_id
      ? await gatewayPaymentStatus(gateway, payment.gateway_payment_id)
      : await gatewayOrderStatus(gateway, payment.gateway_order_id);
  } catch {
    result = null;
  }

  const rawStatus = String(result?.status ?? "PENDING");
  const mapped = gatewayStatusToPayment(rawStatus);
  const gatewayPaymentId = result?.paymentId ?? payment.gateway_payment_id ?? null;
  const gatewayTxnId = result?.txnId ?? payment.gateway_txn_id ?? null;

  if (mapped) {
    const applied = await tx(async (client) => {
      const fresh = (
        await client.query("SELECT * FROM payments WHERE id = $1 FOR UPDATE", [payment.id])
      ).rows[0] as PaymentRow | undefined;
      if (!fresh) return false;
      return applyTransition(client, fresh, mapped, "STATUS_INQUIRY", `Gateway status inquiry ${rawStatus}`, {
        gateway_payment_id: gatewayPaymentId,
        gateway_txn_id: gatewayTxnId,
        failure_code: mapped === "FAILED" ? "GATEWAY_FAILED" : null,
        failure_reason:
          mapped === "FAILED" ? (result?.failureReason ?? "Payment failed at gateway") : null,
      });
    });
    if (applied) await afterStatusChange(payment.id);
    await resolveReconciliation(payment.id, rawStatus);
    return rawStatus;
  }

  const attempts = payment.inquiry_attempts + 1;
  if (attempts >= env.inquiryMaxAttempts) {
    await rawDb.query(
      `UPDATE payments SET inquiry_attempts = $2, next_inquiry_at = NULL, updated_at = now() WHERE id = $1`,
      [payment.id, attempts],
    );
    await queueManual(payment.id, rawStatus, "Status inquiry max attempts reached");
  } else {
    const delayMs =
      env.inquiryBaseMs * Math.pow(3, attempts - 1) * (1 + Math.random() * 0.25);
    await rawDb.query(
      `UPDATE payments
       SET inquiry_attempts = $2,
           next_inquiry_at = now() + ($3 || ' milliseconds')::interval,
           updated_at = now()
       WHERE id = $1`,
      [payment.id, attempts, String(Math.round(delayMs))],
    );
  }
  return rawStatus;
}

export async function paymentStatusHistory(paymentId: number) {
  return query(
    `SELECT id, old_status, new_status, changed_by, reason, created_at
     FROM payment_status_history WHERE payment_id = $1 ORDER BY id ASC`,
    [paymentId],
  );
}

export { hmacHex };
