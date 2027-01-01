import { env } from "../config/env.js";
import { query, rawDb, tx } from "../database/pool.js";
import { acquireLock, releaseLock } from "../common/utils/redis.js";
import { gatewayOrderStatus, gatewayPaymentStatus } from "../gateway-client/gateway.client.js";
import { gatewayById } from "../modules/payment-gateways/payment-gateways.repository.js";
import { retryFailedNotifications } from "../modules/notifications/notifications.service.js";
import {
  afterStatusChange,
  applyTransition,
  inquiryPayment,
  type PaymentRow,
} from "../modules/payments/payments.service.js";
import {
  markReconciliation,
  pendingManualPayments,
  resolveReconciliation,
} from "../modules/reconciliation/reconciliation.service.js";

export async function runInquiryTick() {
  const due = await query<PaymentRow>(
    `SELECT * FROM payments
     WHERE status IN ('INITIATED','PENDING')
       AND gateway_order_id IS NOT NULL
       AND next_inquiry_at IS NOT NULL
       AND next_inquiry_at <= now()
     ORDER BY next_inquiry_at ASC
     LIMIT 20`,
  );
  let handled = 0;
  for (const payment of due) {
    const lockKey = `lock:inquiry:${payment.id}`;
    if (!(await acquireLock(lockKey, 10))) continue;
    try {
      await inquiryPayment(payment);
      handled += 1;
    } catch {
      // row stays due, next tick retries
    } finally {
      await releaseLock(lockKey);
    }
  }
  return handled;
}

export async function runSessionExpiryTick() {
  const result = await rawDb.query(
    `UPDATE payment_sessions SET status = 'EXPIRED'
     WHERE status = 'ACTIVE' AND expires_at < now()
     RETURNING id`,
  );
  return result.rows.length;
}

export async function runNotificationRetryTick() {
  return retryFailedNotifications();
}

export async function runReconciliationTick() {
  const rows = await pendingManualPayments();
  let handled = 0;
  for (const row of rows) {
    const payment = row as PaymentRow & { log_id: number };
    const gateway = await gatewayById(payment.gateway_id);
    if (!gateway || !payment.gateway_order_id) continue;
    let result: any = null;
    try {
      result = payment.gateway_payment_id
        ? await gatewayPaymentStatus(gateway, payment.gateway_payment_id)
        : await gatewayOrderStatus(gateway, payment.gateway_order_id);
    } catch {
      result = null;
    }
    const raw = String(result?.status ?? "PENDING");
    const mapped =
      raw === "SUCCESS" || raw === "FAILED" || raw === "CANCELLED" ? raw : null;
    if (!mapped) {
      await markReconciliation(payment.log_id, raw, "Still pending at gateway");
      continue;
    }
    const applied = await tx(async (client) => {
      const fresh = (
        await client.query("SELECT * FROM payments WHERE id = $1 FOR UPDATE", [payment.id])
      ).rows[0] as PaymentRow | undefined;
      if (!fresh) return false;
      return applyTransition(client, fresh, mapped, "RECONCILIATION", "Reconciliation resolved", {
        gateway_payment_id: result?.paymentId ?? payment.gateway_payment_id,
        gateway_txn_id: result?.txnId ?? payment.gateway_txn_id,
        failure_code: mapped === "FAILED" ? "GATEWAY_FAILED" : null,
        failure_reason:
          mapped === "FAILED" ? (result?.failureReason ?? "Payment failed at gateway") : null,
      });
    });
    if (applied) await afterStatusChange(payment.id);
    await resolveReconciliation(payment.id, raw);
    handled += 1;
  }
  return handled;
}

export function startJobs() {
  setInterval(() => {
    runInquiryTick().catch(() => {});
  }, 2000).unref();
  setInterval(() => {
    runSessionExpiryTick().catch(() => {});
  }, 5000).unref();
  setInterval(() => {
    runNotificationRetryTick().catch(() => {});
  }, 10000).unref();
  setInterval(() => {
    runReconciliationTick().catch(() => {});
  }, 30000).unref();
  if (env.jobsEnabled) {
    console.log("[jobs] status inquiry, session expiry, notification retry, reconciliation started");
  }
}
