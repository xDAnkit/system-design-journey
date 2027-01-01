import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import {
  api,
  createPayment,
  gw,
  gwApprove,
  gwStartPayment,
  login,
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

function gatewayOrderIdFromCheckout(checkoutUrl: string) {
  return new URL(checkoutUrl).pathname.split("/").filter(Boolean).pop() as string;
}

test("Case 11: SMS notification on success saved even if app closed, retry on failure", async () => {
  const token = await login(ctx, "user1@jaldi.test");
  const order = await api(ctx, "POST", "/orders", {
    token,
    payload: {
      items: [
        { product_name: "SMS Test Item", quantity: 1, price: 400, delivery_charge: 0, tax_amount: 20 },
      ],
    },
  });
  assert.equal(order.status, 201);
  const orderId = order.body.data.id as number;

  const created = await createPayment(ctx, token, orderId, "money-11-1");
  const paymentId = created.body.data.payment_id as number;
  const gatewayOrderId = gatewayOrderIdFromCheckout(created.body.data.checkout_url);
  const gatewayPaymentId = await gwStartPayment(ctx, gatewayOrderId);

  // App is closed (logout) before the payment result arrives, SMS provider is down.
  await api(ctx, "POST", "/auth/logout", { token });
  ctx.setSmsForceFail(true);
  const approved = await gwApprove(ctx, gatewayPaymentId, "123456");
  assert.equal(approved.status, 200);

  await waitFor(async () =>
    ctx.query("SELECT 1 FROM payments WHERE id = $1 AND status = 'SUCCESS'", [paymentId]).then(
      (rows) => rows.length > 0,
    ),
  );

  const rows = await waitFor(async () => {
    const list = await ctx.query(
      `SELECT id, channel, template, recipient, status, retry_count, last_error, sent_at
       FROM notifications WHERE payment_id = $1 ORDER BY channel`,
      [paymentId],
    );
    return list.length === 2 ? list : null;
  });
  const sms = rows.find((row: any) => row.channel === "SMS");
  const email = rows.find((row: any) => row.channel === "EMAIL");
  assert.equal(sms.recipient, "9000000002");
  assert.equal(sms.template, "payment_success");
  assert.equal(sms.status, "FAILED");
  assert.equal(sms.retry_count, 1);
  assert.ok(String(sms.last_error).includes("SMS provider timeout"));
  assert.equal(email.status, "SENT");
  assert.ok(email.sent_at);

  // Provider is back, the retry job sends the saved SMS row.
  ctx.setSmsForceFail(false);
  const processed = await ctx.retryFailedNotifications();
  assert.ok(processed >= 1);
  const retried = (
    await ctx.query(
      "SELECT status, retry_count, last_error, sent_at FROM notifications WHERE id = $1",
      [sms.id],
    )
  )[0];
  assert.equal(retried.status, "SENT");
  assert.equal(retried.retry_count, 1);
  assert.equal(retried.last_error, null);
  assert.ok(retried.sent_at);
});

test("Case 12: merchant onboarding, encrypted secrets and redirect payload rules", async () => {
  const admin = await login(ctx, "admin@jaldi.test");
  const user = await login(ctx, "user1@jaldi.test");

  // Merchant onboarding: admin adds a gateway, secrets are stored encrypted and masked.
  const createdGateway = await api(ctx, "POST", "/admin/payment-gateways", {
    token: admin,
    payload: {
      code: "PHONEPE_TEST",
      name: "PhonePe Test",
      priority: 5,
      api_base_url: "http://127.0.0.1:8001",
      callback_url: "http://127.0.0.1:5173/pay/return",
      webhook_url: "http://127.0.0.1:7001/webhooks/PHONEPE_TEST",
      return_url: "http://127.0.0.1:5173/pay/orders",
      merchant_id: "jaldi_merchant",
      api_key: "new_api_key_plain",
      secret_key: "new_secret_plain",
      webhook_secret: "new_webhook_plain",
      allowed_ips: ["127.0.0.1"],
    },
  });
  assert.equal(createdGateway.status, 201);
  const gatewayData = createdGateway.body.data;
  assert.equal(gatewayData.has_api_key, true);
  assert.equal(gatewayData.has_secret_key, true);
  assert.equal(gatewayData.has_webhook_secret, true);
  assert.equal(gatewayData.api_key_encrypted, undefined);
  assert.equal(gatewayData.secret_key_encrypted, undefined);
  assert.equal(JSON.stringify(createdGateway.body).includes("new_secret_plain"), false);

  const stored = (
    await ctx.query(
      "SELECT api_key_encrypted, secret_key_encrypted, webhook_secret_encrypted FROM payment_gateways WHERE id = $1",
      [gatewayData.id],
    )
  )[0];
  assert.ok(stored.api_key_encrypted.startsWith("v1:"));
  assert.equal(stored.api_key_encrypted.includes("new_api_key_plain"), false);
  const { decryptSecret } = await import("../common/utils/crypto.js");
  assert.equal(decryptSecret(stored.api_key_encrypted), "new_api_key_plain");
  assert.equal(decryptSecret(stored.webhook_secret_encrypted), "new_webhook_plain");

  // Gateway rejects unknown merchant credentials.
  const badMerchant = await gw(ctx, "POST", "/gateway/orders", {
    merchantId: "evil_merchant",
    apiKey: "wrong",
    orderId: 1,
    amount: 100,
    currency: "INR",
    callbackUrl: "http://127.0.0.1:5173/pay/return",
    webhookUrl: `${ctx.backendUrl}/webhooks/RAZORPAY`,
  });
  assert.equal(badMerchant.status, 401);
  assert.equal(badMerchant.body.error.code, "INVALID_MERCHANT");

  // Breakup mismatch: the gateway refuses to open a payment page.
  const mismatch = await gw(ctx, "POST", "/gateway/orders", {
    merchantId: "jaldi_merchant",
    apiKey: "jaldi_api_key",
    orderId: 1,
    amount: 999,
    currency: "INR",
    callbackUrl: "http://127.0.0.1:5173/pay/return",
    webhookUrl: `${ctx.backendUrl}/webhooks/RAZORPAY`,
    breakup: { items: 500, delivery: 0, tax: 25, total: 525, totalPaise: 52500 },
  });
  assert.equal(mismatch.status, 400);
  assert.equal(mismatch.body.error.code, "BREAKUP_MISMATCH");
  assert.equal(mismatch.body.checkoutUrl, undefined);

  // Backend refuses to create a payment when order total does not match its items.
  const badOrder = await api(ctx, "POST", "/orders", {
    token: user,
    payload: {
      items: [
        { product_name: "Breakup Item", quantity: 1, price: 500, delivery_charge: 0, tax_amount: 25 },
      ],
    },
  });
  const badOrderId = badOrder.body.data.id as number;
  await ctx.query("UPDATE orders SET total_amount = 999 WHERE id = $1", [badOrderId]);
  const badPayment = await createPayment(ctx, user, badOrderId, "money-12-bad");
  assert.equal(badPayment.status, 400);
  assert.equal(badPayment.body.error.code, "ORDER_BREAKUP_MISMATCH");

  // Amount and user in payload are ignored, values come from DB and token.
  const order = await api(ctx, "POST", "/orders", {
    token: user,
    payload: {
      items: [
        { product_name: "Redirect Item", quantity: 2, price: 250, delivery_charge: 20, tax_amount: 26 },
      ],
    },
  });
  const orderId = order.body.data.id as number;
  const total = order.body.data.total_amount as number;
  assert.equal(total, 546);

  const tampered = await createPayment(ctx, user, orderId, "money-12-1", {
    amount: 1,
    user_id: 999,
    ip_address: "1.2.3.4",
  });
  assert.equal(tampered.status, 200);
  assert.equal(tampered.body.data.amount, total);
  const row = (
    await ctx.query("SELECT user_id, amount::float8 AS amount FROM payments WHERE id = $1", [
      tampered.body.data.payment_id,
    ])
  )[0];
  assert.equal(row.user_id, 2);
  assert.equal(row.amount, total);

  // Redirect payload carries order, gateway order, payment, amount, status and checksum.
  const gatewayOrderId = gatewayOrderIdFromCheckout(tampered.body.data.checkout_url);
  const gatewayPaymentId = await gwStartPayment(ctx, gatewayOrderId);
  const approved = await gwApprove(ctx, gatewayPaymentId, "123456");
  const redirect = new URL(approved.body.redirectUrl);
  assert.equal(`${redirect.origin}${redirect.pathname}`, "http://127.0.0.1:5173/pay/return");
  assert.equal(redirect.searchParams.get("orderId"), String(orderId));
  assert.equal(redirect.searchParams.get("gatewayOrderId"), gatewayOrderId);
  assert.equal(redirect.searchParams.get("gatewayPaymentId"), gatewayPaymentId);
  assert.equal(redirect.searchParams.get("amount"), total.toFixed(2));
  assert.equal(redirect.searchParams.get("status"), "SUCCESS");
  assert.ok((redirect.searchParams.get("checksum") || "").length === 64);

  const verified = await api(ctx, "POST", "/payments/verify-return", {
    payload: {
      orderId: Number(redirect.searchParams.get("orderId")),
      gatewayOrderId: redirect.searchParams.get("gatewayOrderId"),
      gatewayPaymentId: redirect.searchParams.get("gatewayPaymentId"),
      amount: redirect.searchParams.get("amount"),
      status: redirect.searchParams.get("status"),
      checksum: redirect.searchParams.get("checksum"),
    },
  });
  assert.equal(verified.status, 200);
  assert.equal(verified.body.data.verified, true);
});
