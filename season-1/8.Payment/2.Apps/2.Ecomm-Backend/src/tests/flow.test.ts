import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import {
  api,
  createPayment,
  gw,
  gwApprove,
  gwCancel,
  gwCase,
  gwReject,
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

function gatewayOrderIdFromCheckout(checkoutUrl: string) {
  return new URL(checkoutUrl).pathname.split("/").filter(Boolean).pop() as string;
}

test("Case 1: happy path, webhook and redirect together, order PAID", async () => {
  const token = await login(ctx, "user1@jaldi.test");
  const created = await createPayment(ctx, token, 101, "flow-101-1");
  assert.equal(created.status, 200);
  assert.equal(created.body.data.status, "PENDING");
  const paymentId = created.body.data.payment_id as number;
  const gatewayOrderId = gatewayOrderIdFromCheckout(created.body.data.checkout_url);

  const gatewayPaymentId = await gwStartPayment(ctx, gatewayOrderId);
  const approved = await gwApprove(ctx, gatewayPaymentId, "123456");
  assert.equal(approved.status, 200);
  assert.equal(approved.body.status, "SUCCESS");
  assert.ok(String(approved.body.redirectUrl).includes("checksum="));

  const done = await waitFor(async () => {
    const status = await paymentStatus(ctx, token, paymentId);
    return status?.status === "SUCCESS" ? status : null;
  });
  assert.equal(done.status, "SUCCESS");
  assert.equal(done.order_status, "PAID");

  const order = await api(ctx, "GET", "/orders/101", { token });
  assert.equal(order.status, 200);
  assert.equal(order.body.data.status, "PAID");
  assert.equal(order.body.data.latest_payment.status, "SUCCESS");

  const history = await api(ctx, "GET", "/orders/101/history", { token });
  assert.ok(history.body.data.history.some((row: any) => row.new_status === "SUCCESS"));

  // Redirect data is verified but webhook stays the source of truth.
  const redirect = new URL(approved.body.redirectUrl);
  const verify = await api(ctx, "POST", "/payments/verify-return", {
    payload: {
      orderId: Number(redirect.searchParams.get("orderId")),
      gatewayOrderId: redirect.searchParams.get("gatewayOrderId"),
      gatewayPaymentId: redirect.searchParams.get("gatewayPaymentId"),
      amount: redirect.searchParams.get("amount"),
      status: redirect.searchParams.get("status"),
      checksum: redirect.searchParams.get("checksum"),
    },
  });
  assert.equal(verify.status, 200);
  assert.equal(verify.body.data.verified, true);
  assert.equal(verify.body.data.status, "SUCCESS");

  const notifications = await ctx.query(
    "SELECT channel, status FROM notifications WHERE payment_id = $1 ORDER BY channel",
    [paymentId],
  );
  assert.equal(notifications.length, 2);
  assert.ok(notifications.every((row: any) => row.status === "SENT"));
});

test("Case 2: failed and cancelled keep order unpaid, retry is allowed", async () => {
  const token = await login(ctx, "user1@jaldi.test");
  const created = await createPayment(ctx, token, 102, "flow-102-1");
  const paymentId = created.body.data.payment_id as number;
  const gatewayOrderId = gatewayOrderIdFromCheckout(created.body.data.checkout_url);

  const gatewayPaymentId = await gwStartPayment(ctx, gatewayOrderId);
  const rejected = await gwReject(ctx, gatewayPaymentId);
  assert.equal(rejected.status, 200);
  assert.equal(rejected.body.status, "FAILED");

  // Failed webhook alone is not final, payment stays under verification.
  await waitFor(async () =>
    ctx.query("SELECT 1 FROM payments WHERE id = $1 AND failure_code = 'BANK_SAYS_FAILED'", [paymentId]).then(
      (rows) => rows.length > 0,
    ),
  );
  const beforeInquiry = await paymentStatus(ctx, token, paymentId);
  assert.equal(beforeInquiry.status, "PENDING");

  // Status inquiry confirms the real failure.
  await ctx.inquiryTick();
  const failed = await waitFor(async () => {
    const status = await paymentStatus(ctx, token, paymentId);
    return status?.status === "FAILED" ? status : null;
  });
  assert.equal(failed.status, "FAILED");

  const order = await api(ctx, "GET", "/orders/102", { token });
  assert.equal(order.body.data.status, "PENDING");

  // Retry creates a fresh payment attempt on the same order.
  const retry = await api(ctx, "POST", `/payments/${paymentId}/retry`, {
    token,
    headers: { "idempotency-key": "flow-102-retry-1" },
  });
  assert.equal(retry.status, 200);
  const retryId = retry.body.data.payment_id as number;
  assert.notEqual(retryId, paymentId);
  const retryGatewayOrderId = gatewayOrderIdFromCheckout(retry.body.data.checkout_url);

  // Cancel path also leaves the order unpaid and retryable.
  const retryGatewayPaymentId = await gwStartPayment(ctx, retryGatewayOrderId);
  const cancelled = await gwCancel(ctx, retryGatewayPaymentId);
  assert.equal(cancelled.body.status, "CANCELLED");
  const afterCancel = await waitFor(async () => {
    const status = await paymentStatus(ctx, token, retryId);
    return status?.status === "CANCELLED" ? status : null;
  });
  assert.equal(afterCancel.status, "CANCELLED");

  const retryAgain = await api(ctx, "POST", `/payments/${retryId}/retry`, {
    token,
    headers: { "idempotency-key": "flow-102-retry-2" },
  });
  assert.equal(retryAgain.status, 200);
  assert.equal(retryAgain.body.data.status, "PENDING");
});

test("Case 3: money debited but bank says failed stays PENDING, inquiry marks SUCCESS", async () => {
  const token = await login(ctx, "user1@jaldi.test");
  const created = await createPayment(ctx, token, 103, "flow-103-1");
  const paymentId = created.body.data.payment_id as number;
  const gatewayOrderId = gatewayOrderIdFromCheckout(created.body.data.checkout_url);

  const gatewayPaymentId = await gwStartPayment(ctx, gatewayOrderId);
  const caseRun = await gwCase(ctx, gatewayOrderId, 4);
  assert.equal(caseRun.status, 200);
  assert.equal(caseRun.body.status, "PENDING");

  // Failed webhook arrives first. Backend must not mark it final FAILED.
  await waitFor(async () =>
    ctx.query("SELECT 1 FROM payments WHERE id = $1 AND failure_code = 'BANK_SAYS_FAILED'", [paymentId]).then(
      (rows) => rows.length > 0,
    ),
  );
  const stillPending = await paymentStatus(ctx, token, paymentId);
  assert.equal(stillPending.status, "PENDING");
  const orderPending = await api(ctx, "GET", "/orders/103", { token });
  assert.equal(orderPending.body.data.status, "PENDING");

  // Gateway status API flips to SUCCESS after the late success window.
  await waitFor(async () => {
    const res = await gw(ctx, "GET", `/gateway/payments/${gatewayPaymentId}/status`);
    return res.body.status === "SUCCESS";
  }, 5000);

  await ctx.query("UPDATE payments SET next_inquiry_at = now() WHERE id = $1", [paymentId]);
  await ctx.inquiryTick();
  const confirmed = await waitFor(async () => {
    const status = await paymentStatus(ctx, token, paymentId);
    return status?.status === "SUCCESS" ? status : null;
  });
  assert.equal(confirmed.order_status, "PAID");

  // User does not pay again.
  const again = await createPayment(ctx, token, 103, "flow-103-again");
  assert.equal(again.status, 409);
  assert.equal(again.body.error.code, "PAYMENT_ALREADY_SUCCESS");
});

test("Case 4: session timeout, payment done, re-login shows PAID", async () => {
  const token = await login(ctx, "user1@jaldi.test");
  const created = await createPayment(ctx, token, 104, "flow-104-1");
  const paymentId = created.body.data.payment_id as number;
  const gatewayOrderId = gatewayOrderIdFromCheckout(created.body.data.checkout_url);

  const gatewayPaymentId = await gwStartPayment(ctx, gatewayOrderId);
  await gwApprove(ctx, gatewayPaymentId, "123456");
  await waitFor(async () => {
    const status = await paymentStatus(ctx, token, paymentId);
    return status?.status === "SUCCESS";
  });

  // Session expires (logout revokes the session key and row).
  const logout = await api(ctx, "POST", "/auth/logout", { token });
  assert.equal(logout.status, 200);
  const dead = await api(ctx, "GET", "/users/me", { token });
  assert.equal(dead.status, 401);
  assert.equal(dead.body.error.code, "UNAUTHORIZED");

  // Re-login, order is PAID and history is intact.
  const freshToken = await login(ctx, "user1@jaldi.test");
  const order = await api(ctx, "GET", "/orders/104", { token: freshToken });
  assert.equal(order.body.data.status, "PAID");
  const history = await api(ctx, "GET", "/orders/104/history", { token: freshToken });
  assert.equal(history.body.data.status, "PAID");
  assert.ok(history.body.data.history.some((row: any) => row.new_status === "SUCCESS"));
});

test("Case 10: browser closed during payment, webhook arrives, later login shows PAID and receipt", async () => {
  const token = await login(ctx, "user2@jaldi.test");
  const created = await createPayment(ctx, token, 105, "flow-105-1");
  const paymentId = created.body.data.payment_id as number;
  const gatewayOrderId = gatewayOrderIdFromCheckout(created.body.data.checkout_url);

  // User starts payment on gateway then closes the browser.
  await gwStartPayment(ctx, gatewayOrderId);
  await api(ctx, "POST", "/auth/logout", { token });

  // Gateway completes the payment and sends the webhook, no app session involved.
  const caseRun = await gwCase(ctx, gatewayOrderId, 1);
  assert.equal(caseRun.status, 200);
  await waitFor(async () =>
    ctx.query("SELECT 1 FROM payments WHERE id = $1 AND status = 'SUCCESS'", [paymentId]).then(
      (rows) => rows.length > 0,
    ),
  );

  // Later login shows PAID, history and receipt.
  const laterToken = await login(ctx, "user2@jaldi.test");
  const order = await api(ctx, "GET", "/orders/105", { token: laterToken });
  assert.equal(order.body.data.status, "PAID");
  const history = await api(ctx, "GET", "/orders/105/history", { token: laterToken });
  assert.ok(history.body.data.history.some((row: any) => row.new_status === "SUCCESS"));
  const receipt = await api(ctx, "GET", "/orders/105/receipt", { token: laterToken });
  assert.equal(receipt.status, 200);
  assert.equal(receipt.raw.headers["content-disposition"], 'attachment; filename="receipt-105.html"');
  assert.ok(String(receipt.raw.body).includes("Jaldi receipt"));
});
