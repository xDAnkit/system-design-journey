import crypto from "node:crypto";
import {
  config,
  createPayment,
  deliveries,
  effectiveStatus,
  latestPaymentForOrder,
  orders,
  payments,
} from "./store.js";

export function hmacHex(secret, data) {
  return crypto.createHmac("sha256", secret).update(data).digest("hex");
}

export function returnChecksum(payment, order, status) {
  const raw = [
    payment.paymentId,
    order.gatewayOrderId,
    order.orderId,
    Number(payment.amount).toFixed(2),
    status,
  ].join("|");
  return hmacHex(config.secretKey, raw);
}

export function redirectUrl(payment, order, status) {
  const params = new URLSearchParams({
    orderId: String(order.orderId),
    gatewayOrderId: order.gatewayOrderId,
    gatewayPaymentId: payment.paymentId,
    amount: Number(payment.amount).toFixed(2),
    status,
    checksum: returnChecksum(payment, order, status),
  });
  return `${order.callbackUrl}?${params.toString()}`;
}

export function buildPayload(payment, order, event, status) {
  const payload = {
    event,
    gatewayOrderId: order.gatewayOrderId,
    paymentId: payment.paymentId,
    txnId: payment.txnId,
    orderId: order.orderId,
    amount: Number(Number(payment.amount).toFixed(2)),
    status,
  };
  if (event === "payment.failed") {
    payload.failureReason = payment.failureReason || "Bank declined the payment";
  }
  return payload;
}

export async function sendWebhook(url, payload, secret = config.webhookSecret) {
  if (!url) return { delivered: false, reason: "no webhook url" };
  const raw = JSON.stringify(payload);
  const signature = hmacHex(secret, raw);
  const entry = {
    url,
    event: payload.event,
    paymentId: payload.paymentId,
    signedWith: secret === config.webhookSecret ? "gateway" : "other",
    sentAt: new Date().toISOString(),
    httpStatus: null,
    error: null,
  };
  deliveries.unshift(entry);
  if (deliveries.length > 100) deliveries.pop();
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-gateway-signature": signature,
      },
      body: raw,
      signal: AbortSignal.timeout(8000),
    });
    entry.httpStatus = response.status;
    return { delivered: response.ok, httpStatus: response.status };
  } catch (error) {
    entry.error = error instanceof Error ? error.message : "webhook failed";
    return { delivered: false, error: entry.error };
  }
}

export function scheduleWebhook(url, payload, delayMs, secret = config.webhookSecret) {
  if (delayMs <= 0) {
    sendWebhook(url, payload, secret).catch(() => {});
    return;
  }
  setTimeout(() => {
    sendWebhook(url, payload, secret).catch(() => {});
  }, delayMs).unref();
}

export function webhookTarget(order, legacy = false) {
  return legacy ? order.legacyWebhookUrl || order.webhookUrl : order.webhookUrl;
}

/** Called after OTP approve or reject from the bank page. */
export function notifyBankResult(payment, order, status) {
  if (status === "SUCCESS") {
    const delay = payment.caseNo === 10 ? config.redirectDelayMs : payment.caseNo === 5 ? config.webhookDelayMs : 0;
    scheduleWebhook(
      webhookTarget(order),
      buildPayload(payment, order, "payment.success", "SUCCESS"),
      delay,
    );
    return;
  }
  const event = status === "CANCELLED" ? "payment.cancelled" : "payment.failed";
  scheduleWebhook(webhookTarget(order), buildPayload(payment, order, event, status), 0);
}

/** One-click test case runner used by the admin page and the automated tests. */
export async function runCase(gatewayOrderId, caseNoRaw) {
  const caseNo = Number(caseNoRaw);
  const order = orders.get(gatewayOrderId);
  if (!order) return { ok: false, status: 404, error: "Order not found" };
  const payment = latestPaymentForOrder(gatewayOrderId) || createPayment(order, order.paymentMethod, "case");
  payment.caseNo = caseNo;
  const success = () => buildPayload(payment, order, "payment.success", "SUCCESS");
  const failed = (reason) => {
    payment.failureReason = reason;
    return buildPayload(payment, order, "payment.failed", "FAILED");
  };

  switch (caseNo) {
    case 1: {
      payment.status = "SUCCESS";
      order.status = "SUCCESS";
      const result = await sendWebhook(webhookTarget(order), success());
      return { ok: true, caseNo, paymentId: payment.paymentId, status: "SUCCESS", webhook: result };
    }
    case 2: {
      payment.status = "FAILED";
      order.status = "FAILED";
      const result = await sendWebhook(webhookTarget(order), failed("Insufficient funds"));
      return { ok: true, caseNo, paymentId: payment.paymentId, status: "FAILED", webhook: result };
    }
    case 3: {
      payment.status = "CANCELLED";
      order.status = "CANCELLED";
      const payload = buildPayload(payment, order, "payment.cancelled", "CANCELLED");
      const result = await sendWebhook(webhookTarget(order), payload);
      return { ok: true, caseNo, paymentId: payment.paymentId, status: "CANCELLED", webhook: result };
    }
    case 4: {
      // Money debited, bank first says failed, status API stays PENDING then flips to SUCCESS.
      payment.status = "SUCCESS";
      payment.statusApiPendingUntil = Date.now() + config.lateSuccessMs;
      order.status = "SUCCESS";
      const result = await sendWebhook(webhookTarget(order), failed("Bank reported failure after debit"));
      return {
        ok: true,
        caseNo,
        paymentId: payment.paymentId,
        status: "PENDING",
        lateSuccessMs: config.lateSuccessMs,
        webhook: result,
      };
    }
    case 5: {
      payment.status = "SUCCESS";
      order.status = "SUCCESS";
      scheduleWebhook(webhookTarget(order), success(), config.webhookDelayMs);
      return {
        ok: true,
        caseNo,
        paymentId: payment.paymentId,
        status: "SUCCESS",
        webhookDelayedMs: config.webhookDelayMs,
      };
    }
    case 6: {
      payment.status = "SUCCESS";
      order.status = "SUCCESS";
      return { ok: true, caseNo, paymentId: payment.paymentId, status: "SUCCESS", webhook: "none" };
    }
    case 7: {
      payment.status = "SUCCESS";
      order.status = "SUCCESS";
      const results = [];
      for (let i = 0; i < 3; i += 1) {
        results.push(await sendWebhook(webhookTarget(order), success()));
      }
      return { ok: true, caseNo, paymentId: payment.paymentId, status: "SUCCESS", webhooks: results };
    }
    case 8: {
      payment.status = "SUCCESS";
      order.status = "SUCCESS";
      const result = await sendWebhook(webhookTarget(order), success(), "wrong_secret_key");
      return { ok: true, caseNo, paymentId: payment.paymentId, status: "SUCCESS", webhook: result };
    }
    case 9: {
      payment.status = "SUCCESS";
      order.status = "SUCCESS";
      const result = await sendWebhook(webhookTarget(order, true), success());
      return { ok: true, caseNo, paymentId: payment.paymentId, status: "SUCCESS", webhook: result };
    }
    case 10: {
      // Webhook arrives late, redirect arrives first.
      payment.status = "SUCCESS";
      order.status = "SUCCESS";
      scheduleWebhook(webhookTarget(order), success(), config.redirectDelayMs);
      return {
        ok: true,
        caseNo,
        paymentId: payment.paymentId,
        status: "SUCCESS",
        webhookDelayedMs: config.redirectDelayMs,
        redirectUrl: redirectUrl(payment, order, "SUCCESS"),
      };
    }
    default:
      return { ok: false, status: 400, error: "Unknown case number, use 1 to 10" };
  }
}

export function paymentStatusBody(payment, order) {
  return {
    status: effectiveStatus(payment),
    paymentId: payment.paymentId,
    txnId: payment.txnId,
    gatewayOrderId: order.gatewayOrderId,
    orderId: order.orderId,
    amount: Number(payment.amount),
    failureReason: payment.status === "FAILED" ? payment.failureReason : undefined,
  };
}

export function orderStatusBody(order) {
  const payment = latestPaymentForOrder(order.gatewayOrderId);
  if (!payment) return { status: "PENDING", gatewayOrderId: order.gatewayOrderId, orderId: order.orderId };
  return paymentStatusBody(payment, order);
}

export { payments };
