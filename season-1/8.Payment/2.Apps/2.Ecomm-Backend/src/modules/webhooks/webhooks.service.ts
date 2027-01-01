import { z } from "zod";
import { AppError, notFound } from "../../common/errors.js";
import { env } from "../../config/env.js";
import { rawDb, tx } from "../../database/pool.js";
import type { Db } from "../../common/types.js";
import { toPaise } from "../../common/utils/breakup.js";
import { normalizeIp } from "../../common/utils/ip-lookup.js";
import { rateLimitAllowed } from "../../common/utils/rate-limit.js";
import { cacheGet, cacheSet } from "../../common/utils/redis.js";
import { hmacHex, safeEqualHex } from "../../common/utils/signature.js";
import {
  gatewayByCode,
  gatewaySecrets,
  type GatewayRow,
} from "../payment-gateways/payment-gateways.repository.js";
import {
  afterStatusChange,
  applyTransition,
  type PaymentRow,
} from "../payments/payments.service.js";
import { logAudit } from "../audit-logs/audit-logs.service.js";

const payloadSchema = z.object({
  event: z.enum(["payment.success", "payment.failed", "payment.cancelled"]),
  gatewayOrderId: z.string().min(1),
  paymentId: z.string().min(1),
  txnId: z.string().nullable().optional(),
  orderId: z.union([z.number(), z.string()]),
  amount: z.union([z.number(), z.string()]),
  status: z.string().optional(),
  failureReason: z.string().optional(),
});

const SEVEN_DAYS = 7 * 86400;

async function insertEvent(
  db: Db,
  args: {
    gatewayId: number;
    paymentId: number | null;
    eventType: string;
    gatewayPaymentId: string;
    gatewayTxnId: string | null;
    payload: unknown;
    signatureValid: boolean;
    sourceIp: string;
    route: "NEW" | "LEGACY";
    status: string;
    errorCode: string | null;
  },
): Promise<boolean> {
  const result = await db.query(
    `INSERT INTO webhook_events
      (gateway_id, payment_id, event_type, gateway_payment_id, gateway_txn_id,
       payload, signature_valid, source_ip, route, status, error_code)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
     ON CONFLICT (gateway_id, gateway_payment_id, event_type) WHERE status = 'PROCESSED'
     DO NOTHING
     RETURNING id`,
    [
      args.gatewayId,
      args.paymentId,
      args.eventType,
      args.gatewayPaymentId,
      args.gatewayTxnId,
      JSON.stringify(args.payload ?? {}),
      args.signatureValid,
      args.sourceIp,
      args.route,
      args.status,
      args.errorCode,
    ],
  );
  return result.rows.length > 0;
}

export async function handleWebhook(input: {
  gatewayCode: string;
  route: "NEW" | "LEGACY";
  rawBody: string;
  headers: Record<string, any>;
  ip: string;
}) {
  const gateway = await gatewayByCode(input.gatewayCode.toUpperCase());
  if (!gateway) throw notFound("Gateway");

  const ip = normalizeIp(input.ip);
  let payload: any = {};
  try {
    payload = JSON.parse(input.rawBody || "{}");
  } catch {
    payload = {};
  }
  const eventType = String(payload?.event ?? "unknown");
  const gatewayPaymentId = String(payload?.paymentId ?? "UNKNOWN");
  const gatewayTxnId = payload?.txnId ? String(payload.txnId) : null;

  const reject = async (
    errorCode: string,
    signatureValid: boolean,
    statusCode: number,
    message: string,
  ): Promise<never> => {
    await insertEvent(rawDb, {
      gatewayId: gateway.id,
      paymentId: null,
      eventType,
      gatewayPaymentId,
      gatewayTxnId,
      payload,
      signatureValid,
      sourceIp: ip,
      route: input.route,
      status: "REJECTED",
      errorCode,
    });
    await logAudit({
      actor: "WEBHOOK",
      action: "WEBHOOK_REJECTED",
      entity: "webhook_events",
      entityId: null,
      sourceIp: ip,
      newValue: { gateway: gateway.code, eventType, errorCode, route: input.route },
    });
    throw new AppError(statusCode, errorCode, message);
  };

  // 1. legacy URL switch
  if (input.route === "LEGACY" && gateway.config?.legacy_enabled === false) {
    await reject("LEGACY_WEBHOOK_DISABLED", false, 410, "Legacy webhook URL is disabled");
  }

  // 2. IP allowlist
  const allowedIps = Array.isArray(gateway.allowed_ips)
    ? gateway.allowed_ips.map((value: string) => normalizeIp(value))
    : [];
  if (allowedIps.length > 0 && !allowedIps.includes(ip)) {
    await reject("WEBHOOK_IP_BLOCKED", false, 403, `Source IP ${ip} is not allowed`);
  }

  // 3. rate limit
  const allowed = await rateLimitAllowed(
    `rl:webhook:${gateway.code}:${ip}`,
    env.webhookRateLimit,
    60,
  );
  if (!allowed) {
    await logAudit({
      actor: "WEBHOOK",
      action: "WEBHOOK_RATE_LIMITED",
      entity: "webhook_events",
      sourceIp: ip,
      newValue: { gateway: gateway.code, ip },
    });
    throw new AppError(429, "WEBHOOK_RATE_LIMITED", "Too many webhook calls");
  }

  // 4. signature, timing safe compare
  const secret = gatewaySecrets(gateway).webhookSecret;
  const signature = String(input.headers["x-gateway-signature"] ?? "");
  const expected = hmacHex(secret, input.rawBody);
  if (!safeEqualHex(expected, signature)) {
    await reject("WEBHOOK_BAD_SIGNATURE", false, 401, "Invalid webhook signature");
  }

  // 5. payload validation
  const parsed = payloadSchema.safeParse(payload);
  const data = parsed.success ? parsed.data : null;
  if (!data) {
    return reject("WEBHOOK_BAD_PAYLOAD", true, 400, "Invalid webhook payload");
  }

  // 6. Redis fast dedupe, DB unique is the real guard
  const dedupeKey = `wh:seen:${gateway.id}:${data.paymentId}:${data.event}`;
  if (await cacheGet(dedupeKey)) {
    await logAudit({
      actor: "WEBHOOK",
      action: "WEBHOOK_DUPLICATE",
      entity: "webhook_events",
      sourceIp: ip,
      newValue: { gateway: gateway.code, eventType: data.event, cached: true },
    });
    return { received: true, status: "DUPLICATE" };
  }

  const outcome = await tx(async (client) => {
    const paymentRow = (
      await client.query("SELECT * FROM payments WHERE gateway_order_id = $1 FOR UPDATE", [
        data.gatewayOrderId,
      ])
    ).rows[0] as PaymentRow | undefined;

    if (!paymentRow) {
      await insertEvent(client, {
        gatewayId: gateway.id,
        paymentId: null,
        eventType: data.event,
        gatewayPaymentId: data.paymentId,
        gatewayTxnId: data.txnId ?? null,
        payload: data,
        signatureValid: true,
        sourceIp: ip,
        route: input.route,
        status: "IGNORED",
        errorCode: "PAYMENT_NOT_FOUND",
      });
      return { status: "IGNORED" as const };
    }

    if (toPaise(data.amount) !== toPaise(paymentRow.amount)) {
      await insertEvent(client, {
        gatewayId: gateway.id,
        paymentId: paymentRow.id,
        eventType: data.event,
        gatewayPaymentId: data.paymentId,
        gatewayTxnId: data.txnId ?? null,
        payload: data,
        signatureValid: true,
        sourceIp: ip,
        route: input.route,
        status: "REJECTED",
        errorCode: "WEBHOOK_AMOUNT_MISMATCH",
      });
      return { status: "AMOUNT_MISMATCH" as const, paymentId: paymentRow.id };
    }

    const inserted = await insertEvent(client, {
      gatewayId: gateway.id,
      paymentId: paymentRow.id,
      eventType: data.event,
      gatewayPaymentId: data.paymentId,
      gatewayTxnId: data.txnId ?? null,
      payload: data,
      signatureValid: true,
      sourceIp: ip,
      route: input.route,
      status: "PROCESSED",
      errorCode: null,
    });
    if (!inserted) {
      return { status: "DUPLICATE" as const, paymentId: paymentRow.id };
    }

    let changed = false;
    if (data.event === "payment.success") {
      changed = await applyTransition(
        client,
        paymentRow,
        "SUCCESS",
        "WEBHOOK",
        "Gateway webhook payment.success",
        {
          gateway_payment_id: data.paymentId,
          gateway_txn_id: data.txnId ?? null,
        },
      );
    } else if (data.event === "payment.failed") {
      // Never final on webhook alone. Stay PENDING under verification.
      if (paymentRow.status === "INITIATED") {
        changed = await applyTransition(
          client,
          paymentRow,
          "PENDING",
          "WEBHOOK",
          "Failed webhook, under verification",
          { gateway_payment_id: data.paymentId, gateway_txn_id: data.txnId ?? null },
        );
      }
      if (paymentRow.status === "INITIATED" || paymentRow.status === "PENDING") {
        await client.query(
          `UPDATE payments
           SET failure_code = 'BANK_SAYS_FAILED', failure_reason = $2,
               next_inquiry_at = now(), inquiry_attempts = 0,
               gateway_payment_id = COALESCE(gateway_payment_id, $3),
               gateway_txn_id = COALESCE(gateway_txn_id, $4),
               updated_at = now()
           WHERE id = $1`,
          [
            paymentRow.id,
            data.failureReason ?? "Gateway reported failure",
            data.paymentId,
            data.txnId ?? null,
          ],
        );
        await client.query(
          `UPDATE payment_attempts
           SET failure_code = 'BANK_SAYS_FAILED', failure_reason = $2
           WHERE payment_id = $1 AND status IN ('INITIATED','PENDING')`,
          [paymentRow.id, data.failureReason ?? "Gateway reported failure"],
        );
      }
    } else if (data.event === "payment.cancelled") {
      changed = await applyTransition(
        client,
        paymentRow,
        "CANCELLED",
        "WEBHOOK",
        "Gateway webhook payment.cancelled",
        {
          gateway_payment_id: data.paymentId,
          gateway_txn_id: data.txnId ?? null,
        },
      );
    }
    return { status: "PROCESSED" as const, paymentId: paymentRow.id, changed };
  });

  if (outcome.status === "AMOUNT_MISMATCH") {
    await logAudit({
      actor: "WEBHOOK",
      action: "WEBHOOK_AMOUNT_MISMATCH",
      entity: "payments",
      entityId: outcome.paymentId,
      sourceIp: ip,
      newValue: { payload_amount: data.amount, gateway: gateway.code },
    });
    throw new AppError(400, "WEBHOOK_AMOUNT_MISMATCH", "Webhook amount does not match payment");
  }

  if (outcome.status === "PROCESSED") {
    await cacheSet(dedupeKey, "1", SEVEN_DAYS);
    if (outcome.changed) await afterStatusChange(outcome.paymentId);
    await logAudit({
      actor: "WEBHOOK",
      action: "WEBHOOK_PROCESSED",
      entity: "payments",
      entityId: outcome.paymentId,
      sourceIp: ip,
      newValue: {
        event: data.event,
        gateway: gateway.code,
        route: input.route,
        changed: outcome.changed,
      },
    });
  } else if (outcome.status === "DUPLICATE" || outcome.status === "IGNORED") {
    await logAudit({
      actor: "WEBHOOK",
      action: `WEBHOOK_${outcome.status}`,
      entity: "payments",
      entityId: (outcome as any).paymentId ?? null,
      sourceIp: ip,
      newValue: { event: data.event, gateway: gateway.code, route: input.route },
    });
  }

  return { received: true, status: outcome.status };
}

export type { GatewayRow };
