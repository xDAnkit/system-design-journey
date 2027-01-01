import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import {
  api,
  createPayment,
  gw,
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

function gatewayOrderIdFromCheckout(checkoutUrl: string) {
  return new URL(checkoutUrl).pathname.split("/").filter(Boolean).pop() as string;
}

test("Case 5: webhook vs redirect race, redirect first shows PENDING then SUCCESS, never FAILED", async () => {
  const token = await login(ctx, "user1@jaldi.test");
  const created = await createPayment(ctx, token, 101, "race-101-1");
  const paymentId = created.body.data.payment_id as number;
  const gatewayOrderId = gatewayOrderIdFromCheckout(created.body.data.checkout_url);

  await gwStartPayment(ctx, gatewayOrderId);
  // Case 5 marks payment SUCCESS at gateway and delays the webhook.
  const caseRun = await gwCase(ctx, gatewayOrderId, 5);
  assert.equal(caseRun.status, 200);
  assert.equal(caseRun.body.status, "SUCCESS");
  assert.ok(caseRun.body.webhookDelayedMs >= 1000);

  const seen: string[] = [];
  for (let i = 0; i < 4; i += 1) {
    const status = await paymentStatus(ctx, token, paymentId);
    seen.push(status.status);
    assert.notEqual(status.status, "FAILED", "must never show FAILED during race");
    assert.equal(status.order_status, "PENDING");
    await new Promise((r) => setTimeout(r, 120));
  }
  assert.ok(seen.includes("PENDING") || seen.includes("INITIATED"));

  // Webhook arrives later and flips the payment to SUCCESS.
  const final = await waitFor(async () => {
    const status = await paymentStatus(ctx, token, paymentId);
    return status?.status === "SUCCESS" ? status : null;
  }, 8000);
  assert.equal(final.status, "SUCCESS");
  assert.equal(final.order_status, "PAID");
});

test("Case 6: status inquiry polling, no webhook, backoff jitter and reconciliation queue", async () => {
  const token = await login(ctx, "user1@jaldi.test");

  // Part A: webhook never arrives, polling confirms SUCCESS from gateway status API.
  const polling = await createPayment(ctx, token, 102, "race-102-1");
  const pollingPaymentId = polling.body.data.payment_id as number;
  const pollingGatewayOrderId = gatewayOrderIdFromCheckout(polling.body.data.checkout_url);
  await gwStartPayment(ctx, pollingGatewayOrderId);
  const noWebhook = await gwCase(ctx, pollingGatewayOrderId, 6);
  assert.equal(noWebhook.status, 200);

  const before = await paymentStatus(ctx, token, pollingPaymentId);
  assert.equal(before.status, "PENDING");

  await ctx.query("UPDATE payments SET next_inquiry_at = now() WHERE id = $1", [pollingPaymentId]);
  const handled = await ctx.inquiryTick();
  assert.ok(handled >= 1);
  const confirmed = await waitFor(async () => {
    const status = await paymentStatus(ctx, token, pollingPaymentId);
    return status?.status === "SUCCESS" ? status : null;
  });
  assert.equal(confirmed.order_status, "PAID");

  // Part B: gateway stays PENDING, backoff grows, max retries go to reconciliation queue.
  const stuck = await createPayment(ctx, token, 103, "race-103-1");
  const stuckPaymentId = stuck.body.data.payment_id as number;
  const stuckGatewayOrderId = gatewayOrderIdFromCheckout(stuck.body.data.checkout_url);
  await gwStartPayment(ctx, stuckGatewayOrderId);

  await ctx.query("UPDATE payments SET next_inquiry_at = now() WHERE id = $1", [stuckPaymentId]);
  await ctx.inquiryTick();
  const afterFirst = (
    await ctx.query(
      "SELECT inquiry_attempts, next_inquiry_at > now() AS future FROM payments WHERE id = $1",
      [stuckPaymentId],
    )
  )[0];
  assert.equal(afterFirst.inquiry_attempts, 1);
  assert.equal(afterFirst.future, true);

  // Retry until max attempts, forcing due time between ticks.
  const maxAttempts = 3;
  for (let attempt = 2; attempt <= maxAttempts; attempt += 1) {
    await ctx.query("UPDATE payments SET next_inquiry_at = now() WHERE id = $1", [stuckPaymentId]);
    await ctx.inquiryTick();
  }
  const exhausted = (
    await ctx.query(
      "SELECT inquiry_attempts, next_inquiry_at FROM payments WHERE id = $1",
      [stuckPaymentId],
    )
  )[0];
  assert.ok(exhausted.inquiry_attempts >= maxAttempts);
  assert.equal(exhausted.next_inquiry_at, null);

  const queue = await ctx.query(
    "SELECT match_status, remarks FROM reconciliation_logs WHERE payment_id = $1",
    [stuckPaymentId],
  );
  assert.equal(queue.length, 1);
  assert.equal(queue[0].match_status, "PENDING_MANUAL");

  // Payment stays PENDING until manual reconciliation.
  const stillPending = await paymentStatus(ctx, token, stuckPaymentId);
  assert.equal(stillPending.status, "PENDING");
});

test("Case 7: duplicate webhook x3 is idempotent, one record, all 200 OK", async () => {
  const token = await login(ctx, "user1@jaldi.test");
  const created = await createPayment(ctx, token, 104, "race-104-1");
  const paymentId = created.body.data.payment_id as number;
  const gatewayOrderId = gatewayOrderIdFromCheckout(created.body.data.checkout_url);

  const gatewayPaymentId = await gwStartPayment(ctx, gatewayOrderId);
  const caseRun = await gwCase(ctx, gatewayOrderId, 7);
  assert.equal(caseRun.status, 200);
  assert.ok(Array.isArray(caseRun.body.webhooks));
  assert.equal(caseRun.body.webhooks.length, 3);
  for (const delivery of caseRun.body.webhooks) {
    assert.equal(delivery.httpStatus, 200);
  }

  const confirmed = await waitFor(async () => {
    const status = await paymentStatus(ctx, token, paymentId);
    return status?.status === "SUCCESS" ? status : null;
  });
  assert.equal(confirmed.status, "SUCCESS");

  // Wait for any duplicate call to settle.
  await new Promise((r) => setTimeout(r, 300));

  const events = await ctx.query(
    `SELECT status, route, signature_valid FROM webhook_events
     WHERE payment_id = $1 AND event_type = 'payment.success'`,
    [paymentId],
  );
  assert.equal(events.length, 1);
  assert.equal(events[0].status, "PROCESSED");
  assert.equal(events[0].signature_valid, true);

  const payments = await ctx.query(
    "SELECT id, status, gateway_payment_id, gateway_txn_id FROM payments WHERE order_id = $1",
    [104],
  );
  assert.equal(payments.length, 1);
  assert.equal(payments[0].status, "SUCCESS");
  assert.equal(payments[0].gateway_payment_id, gatewayPaymentId);

  const history = await ctx.query(
    `SELECT new_status FROM payment_status_history WHERE payment_id = $1 ORDER BY id`,
    [paymentId],
  );
  assert.equal(history.filter((row: any) => row.new_status === "SUCCESS").length, 1);
});
