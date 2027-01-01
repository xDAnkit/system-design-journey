import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import {
  api,
  createPayment,
  gw,
  gwApprove,
  gwCase,
  gwStartPayment,
  login,
  paymentStatus,
  startTestEnv,
  waitFor,
  type TestContext,
} from "./helpers.js";

let ctx: TestContext;

before(async () => {
  ctx = await startTestEnv();
});

after(async () => {
  await ctx.close();
});

const WEBHOOK_SECRET = "jaldi_webhook_secret";
const SECRET_KEY = "jaldi_secret_key";

function gatewayOrderIdFromCheckout(checkoutUrl: string) {
  return new URL(checkoutUrl).pathname.split("/").filter(Boolean).pop() as string;
}

function sign(secret: string, raw: string) {
  return crypto.createHmac("sha256", secret).update(raw).digest("hex");
}

function returnChecksum(data: {
  gatewayPaymentId: string;
  gatewayOrderId: string;
  orderId: number | string;
  amount: number | string;
  status: string;
}) {
  const raw = [
    data.gatewayPaymentId,
    data.gatewayOrderId,
    data.orderId,
    Number(data.amount).toFixed(2),
    data.status,
  ].join("|");
  return sign(SECRET_KEY, raw);
}

async function postWebhook(pathName: string, payload: unknown, signature: string) {
  const raw = JSON.stringify(payload);
  const res = await fetch(ctx.backendUrl + pathName, {
    method: "POST",
    headers: { "content-type": "application/json", "x-gateway-signature": signature },
    body: raw,
  });
  let body: any = null;
  try {
    body = await res.json();
  } catch {
    body = null;
  }
  return { status: res.status, body };
}

test("Case 8: fake webhook attack rejected, no status change, audit row written", async () => {
  const token = await login(ctx, "user1@jaldi.test");
  const created = await createPayment(ctx, token, 101, "sec-101-1");
  const paymentId = created.body.data.payment_id as number;
  const gatewayOrderId = gatewayOrderIdFromCheckout(created.body.data.checkout_url);
  const gatewayPaymentId = await gwStartPayment(ctx, gatewayOrderId);

  // Gateway case 8 sends payment.success signed with the wrong secret.
  const fake = await gwCase(ctx, gatewayOrderId, 8);
  assert.equal(fake.status, 200);
  assert.equal(fake.body.webhook.httpStatus, 401);

  const status = await paymentStatus(ctx, token, paymentId);
  assert.equal(status.status, "PENDING");
  const order = await api(ctx, "GET", "/orders/101", { token });
  assert.equal(order.body.data.status, "PENDING");

  const rejected = await ctx.query(
    `SELECT status, signature_valid, error_code FROM webhook_events
     WHERE gateway_payment_id = $1 AND event_type = 'payment.success'`,
    [gatewayPaymentId],
  );
  assert.ok(rejected.length >= 1);
  for (const row of rejected) {
    assert.equal(row.status, "REJECTED");
    assert.equal(row.signature_valid, false);
    assert.equal(row.error_code, "WEBHOOK_BAD_SIGNATURE");
  }

  const audit = await ctx.query(
    "SELECT actor, action, source_ip FROM audit_logs WHERE action = 'WEBHOOK_REJECTED' ORDER BY id DESC LIMIT 1",
  );
  assert.equal(audit.length, 1);
  assert.equal(audit[0].actor, "WEBHOOK");

  // Direct attacker call without a valid signature is also rejected.
  const direct = await postWebhook(
    "/webhooks/RAZORPAY",
    {
      event: "payment.success",
      gatewayOrderId,
      paymentId: gatewayPaymentId,
      txnId: "txn_fake",
      orderId: 101,
      amount: 1214.95,
      status: "SUCCESS",
    },
    "0".repeat(64),
  );
  assert.equal(direct.status, 401);
  assert.equal(direct.body.error.code, "WEBHOOK_BAD_SIGNATURE");
});

test("Case 9: return data is verified, checksum and amount must match, webhook stays source of truth", async () => {
  const token = await login(ctx, "user1@jaldi.test");
  const created = await createPayment(ctx, token, 102, "sec-102-1");
  const paymentId = created.body.data.payment_id as number;
  const gatewayOrderId = gatewayOrderIdFromCheckout(created.body.data.checkout_url);
  const gatewayPaymentId = await gwStartPayment(ctx, gatewayOrderId);
  const approved = await gwApprove(ctx, gatewayPaymentId, "123456");
  const redirect = new URL(approved.body.redirectUrl);

  await waitFor(async () => {
    const status = await paymentStatus(ctx, token, paymentId);
    return status?.status === "SUCCESS";
  });

  const orderId = Number(redirect.searchParams.get("orderId"));
  const amount = Number(redirect.searchParams.get("amount"));
  const statusParam = redirect.searchParams.get("status") as string;

  // Bad checksum is rejected and logged.
  const badChecksum = await api(ctx, "POST", "/payments/verify-return", {
    payload: {
      orderId,
      gatewayOrderId,
      gatewayPaymentId,
      amount,
      status: statusParam,
      checksum: "a".repeat(64),
    },
  });
  assert.equal(badChecksum.status, 401);
  assert.equal(badChecksum.body.error.code, "RETURN_CHECKSUM_INVALID");
  const checksumAudit = await ctx.query(
    "SELECT action FROM audit_logs WHERE action = 'RETURN_CHECKSUM_FAILED' ORDER BY id DESC LIMIT 1",
  );
  assert.equal(checksumAudit.length, 1);

  // Valid checksum but tampered amount is rejected.
  const tamperedAmount = amount + 100;
  const tamperedAmountRes = await api(ctx, "POST", "/payments/verify-return", {
    payload: {
      orderId,
      gatewayOrderId,
      gatewayPaymentId,
      amount: tamperedAmount,
      status: statusParam,
      checksum: returnChecksum({
        gatewayPaymentId,
        gatewayOrderId,
        orderId,
        amount: tamperedAmount,
        status: statusParam,
      }),
    },
  });
  assert.equal(tamperedAmountRes.status, 400);
  assert.equal(tamperedAmountRes.body.error.code, "RETURN_AMOUNT_MISMATCH");

  // Valid checksum but wrong order id is rejected.
  const wrongOrder = await api(ctx, "POST", "/payments/verify-return", {
    payload: {
      orderId: 9999,
      gatewayOrderId,
      gatewayPaymentId,
      amount,
      status: statusParam,
      checksum: returnChecksum({
        gatewayPaymentId,
        gatewayOrderId,
        orderId: 9999,
        amount,
        status: statusParam,
      }),
    },
  });
  assert.equal(wrongOrder.status, 400);
  assert.equal(wrongOrder.body.error.code, "RETURN_AMOUNT_MISMATCH");

  // Correct data is accepted.
  const ok = await api(ctx, "POST", "/payments/verify-return", {
    payload: {
      orderId,
      gatewayOrderId,
      gatewayPaymentId,
      amount,
      status: statusParam,
      checksum: redirect.searchParams.get("checksum"),
    },
  });
  assert.equal(ok.status, 200);
  assert.equal(ok.body.data.verified, true);
});

test("Case 13: IP allowlist, rate limit, signature order and audit trail", async () => {
  const admin = await login(ctx, "admin@jaldi.test");
  const user = await login(ctx, "user1@jaldi.test");
  const created = await createPayment(ctx, user, 103, "sec-103-1");
  const paymentId = created.body.data.payment_id as number;
  const gatewayOrderId = gatewayOrderIdFromCheckout(created.body.data.checkout_url);
  const gatewayPaymentId = await gwStartPayment(ctx, gatewayOrderId);
  const amount = created.body.data.amount as number;
  const payload = {
    event: "payment.success",
    gatewayOrderId,
    paymentId: gatewayPaymentId,
    txnId: "txn_sec_103",
    orderId: 103,
    amount,
    status: "SUCCESS",
  };
  const raw = JSON.stringify(payload);
  const signature = sign(WEBHOOK_SECRET, raw);

  // 1. IP allowlist runs before signature and processing.
  const restrict = await api(ctx, "PATCH", "/admin/payment-gateways/1", {
    token: admin,
    payload: { allowed_ips: ["10.9.9.9"] },
  });
  assert.equal(restrict.status, 200);
  const blocked = await postWebhook("/webhooks/RAZORPAY", payload, signature);
  assert.equal(blocked.status, 403);
  assert.equal(blocked.body.error.code, "WEBHOOK_IP_BLOCKED");
  const blockedEvent = await ctx.query(
    `SELECT status, error_code, source_ip FROM webhook_events
     WHERE gateway_payment_id = $1 ORDER BY id DESC LIMIT 1`,
    [gatewayPaymentId],
  );
  assert.equal(blockedEvent[0].status, "REJECTED");
  assert.equal(blockedEvent[0].error_code, "WEBHOOK_IP_BLOCKED");

  const allow = await api(ctx, "PATCH", "/admin/payment-gateways/1", {
    token: admin,
    payload: { allowed_ips: ["127.0.0.1", "::1"] },
  });
  assert.equal(allow.status, 200);

  // 2. Rate limit runs before signature and processing.
  const redisUtil = await import("../common/utils/redis.js");
  await redisUtil.cacheSet("rl:webhook:RAZORPAY:127.0.0.1", "999", 60);
  const limited = await postWebhook("/webhooks/RAZORPAY", payload, signature);
  assert.equal(limited.status, 429);
  assert.equal(limited.body.error.code, "WEBHOOK_RATE_LIMITED");
  const rateAudit = await ctx.query(
    "SELECT action FROM audit_logs WHERE action = 'WEBHOOK_RATE_LIMITED' ORDER BY id DESC LIMIT 1",
  );
  assert.equal(rateAudit.length, 1);
  await redisUtil.cacheDel("rl:webhook:RAZORPAY:127.0.0.1");

  // 3. Valid webhook after both gates passes and every step is audited.
  const accepted = await postWebhook("/webhooks/RAZORPAY", payload, signature);
  assert.equal(accepted.status, 200);
  assert.equal(accepted.body.data.status, "PROCESSED");

  const status = await waitFor(async () => {
    const value = await paymentStatus(ctx, user, paymentId);
    return value?.status === "SUCCESS" ? value : null;
  });
  assert.equal(status.order_status, "PAID");

  const processedEvent = await ctx.query(
    `SELECT status, signature_valid, source_ip, created_at, route
     FROM webhook_events WHERE payment_id = $1 AND status = 'PROCESSED'`,
    [paymentId],
  );
  assert.equal(processedEvent.length, 1);
  assert.equal(processedEvent[0].signature_valid, true);
  assert.equal(processedEvent[0].route, "NEW");
  assert.ok(processedEvent[0].source_ip);
  assert.ok(processedEvent[0].created_at);

  const processedAudit = await ctx.query(
    `SELECT actor, action, source_ip, new_value FROM audit_logs
     WHERE action = 'WEBHOOK_PROCESSED' AND entity_id = $1 ORDER BY id DESC LIMIT 1`,
    [String(paymentId)],
  );
  assert.equal(processedAudit.length, 1);
  assert.equal(processedAudit[0].actor, "WEBHOOK");
  assert.ok(processedAudit[0].source_ip);
  assert.equal(processedAudit[0].new_value?.event, "payment.success");
});

test("Case 14: webhook domain migration, legacy and new URL both active, legacy can be disabled", async () => {
  const admin = await login(ctx, "admin@jaldi.test");
  const user = await login(ctx, "user1@jaldi.test");

  // Legacy URL works while new URL is also active.
  const legacyPayment = await createPayment(ctx, user, 104, "sec-104-1");
  const legacyPaymentId = legacyPayment.body.data.payment_id as number;
  const legacyGatewayOrderId = gatewayOrderIdFromCheckout(legacyPayment.body.data.checkout_url);
  await gwStartPayment(ctx, legacyGatewayOrderId);
  const legacyCase = await gwCase(ctx, legacyGatewayOrderId, 9);
  assert.equal(legacyCase.status, 200);
  assert.equal(legacyCase.body.webhook.httpStatus, 200);

  const legacyDone = await waitFor(async () => {
    const value = await paymentStatus(ctx, user, legacyPaymentId);
    return value?.status === "SUCCESS" ? value : null;
  });
  assert.equal(legacyDone.order_status, "PAID");
  const legacyEvent = await ctx.query(
    "SELECT route, status FROM webhook_events WHERE payment_id = $1 AND status = 'PROCESSED'",
    [legacyPaymentId],
  );
  assert.equal(legacyEvent.length, 1);
  assert.equal(legacyEvent[0].route, "LEGACY");

  // New URL keeps working at the same time (zero downtime).
  const newOrder = await api(ctx, "POST", "/orders", {
    token: user,
    payload: {
      items: [{ product_name: "Migration Test Item", quantity: 1, price: 500, delivery_charge: 0, tax_amount: 25 }],
    },
  });
  assert.equal(newOrder.status, 201);
  const newOrderId = newOrder.body.data.id as number;
  const newPayment = await createPayment(ctx, user, newOrderId, "sec-14-new");
  const newPaymentId = newPayment.body.data.payment_id as number;
  const newGatewayOrderId = gatewayOrderIdFromCheckout(newPayment.body.data.checkout_url);
  await gwStartPayment(ctx, newGatewayOrderId);
  const newCase = await gwCase(ctx, newGatewayOrderId, 1);
  assert.equal(newCase.status, 200);
  assert.equal(newCase.body.webhook.httpStatus, 200);
  const newDone = await waitFor(async () => {
    const value = await paymentStatus(ctx, user, newPaymentId);
    return value?.status === "SUCCESS" ? value : null;
  });
  assert.equal(newDone.order_status, "PAID");

  // Disable legacy only after traffic moved. Legacy URL returns 410.
  const disable = await api(ctx, "PATCH", "/admin/payment-gateways/1", {
    token: admin,
    payload: { config: { legacy_enabled: false } },
  });
  assert.equal(disable.status, 200);
  assert.equal(disable.body.data.config.legacy_enabled, false);

  const payload = {
    event: "payment.success",
    gatewayOrderId: newGatewayOrderId,
    paymentId: "pay_legacy_off",
    txnId: "txn_legacy_off",
    orderId: newOrderId,
    amount: 525,
    status: "SUCCESS",
  };
  const raw = JSON.stringify(payload);
  const off = await postWebhook("/webhooks/legacy/RAZORPAY", payload, sign(WEBHOOK_SECRET, raw));
  assert.equal(off.status, 410);
  assert.equal(off.body.error.code, "LEGACY_WEBHOOK_DISABLED");
});
