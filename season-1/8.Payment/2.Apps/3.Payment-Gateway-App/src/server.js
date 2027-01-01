import express from "express";
import {
  banks,
  config,
  createOrder,
  createPayment,
  createRefund,
  deliveries,
  latestPaymentForOrder,
  orders,
  payments,
  refunds,
} from "./store.js";
import { adminPage, bankPage, bankResultPage, checkoutPage } from "./pages.js";
import {
  notifyBankResult,
  orderStatusBody,
  paymentStatusBody,
  redirectUrl,
  runCase,
} from "./webhook.js";

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

function wantsJson(req) {
  if (req.query.json === "1" || req.headers["x-requested-with"] === "fetch") return true;
  if (req.is("application/json")) return true;
  return String(req.headers.accept || "").includes("application/json");
}

function fail(res, status, code, message) {
  return res.status(status).json({ error: { code, message } });
}

function toPaise(value) {
  return Math.round(Number(value) * 100);
}

app.get("/", (req, res) => res.redirect("/gateway/admin"));

app.get("/health", (req, res) => res.json({ ok: true, service: "jaldi-mock-gateway" }));

// Create gateway order. Called by the Jaldi backend only.
app.post("/gateway/orders", (req, res) => {
  const body = req.body || {};
  if (body.merchantId !== config.merchantId || body.apiKey !== config.apiKey) {
    return fail(res, 401, "INVALID_MERCHANT", "Unknown merchant or api key");
  }
  const amount = Number(body.amount);
  if (!Number.isFinite(amount) || amount <= 0) {
    return fail(res, 400, "INVALID_AMOUNT", "amount must be a positive number");
  }
  if (body.breakup && toPaise(body.breakup.total) !== toPaise(amount)) {
    return fail(res, 400, "BREAKUP_MISMATCH", "breakup total does not match amount");
  }
  if (!body.callbackUrl || !body.webhookUrl) {
    return fail(res, 400, "INVALID_REQUEST", "callbackUrl and webhookUrl are required");
  }
  const order = createOrder(body);
  return res.status(201).json({
    gatewayOrderId: order.gatewayOrderId,
    checkoutUrl: `${config.baseUrl}/gateway/checkout/${order.gatewayOrderId}`,
    status: "CREATED",
  });
});

app.get("/gateway/checkout/:gatewayOrderId", (req, res) => {
  const order = orders.get(req.params.gatewayOrderId);
  if (!order) return fail(res, 404, "ORDER_NOT_FOUND", "Gateway order not found");
  return res.type("html").send(checkoutPage(order));
});

// Start a payment attempt on an order. Accepts form posts from the checkout page or JSON.
app.post("/gateway/payments/:gatewayOrderId/pay", (req, res) => {
  const order = orders.get(req.params.gatewayOrderId);
  if (!order) {
    if (wantsJson(req)) return fail(res, 404, "ORDER_NOT_FOUND", "Gateway order not found");
    return res.status(404).type("html").send("Order not found");
  }
  const payment = createPayment(order, req.body?.method, req.body?.detail);
  if (wantsJson(req)) {
    return res.status(201).json({
      paymentId: payment.paymentId,
      status: "PENDING",
      bankPageUrl: `${config.baseUrl}/gateway/bank/${payment.paymentId}`,
    });
  }
  return res.redirect(`/gateway/bank/${payment.paymentId}`);
});

app.get("/gateway/bank/:paymentId", (req, res) => {
  const payment = payments.get(req.params.paymentId);
  if (!payment) return fail(res, 404, "PAYMENT_NOT_FOUND", "Payment not found");
  const order = orders.get(payment.gatewayOrderId);
  return res.type("html").send(bankPage(order, payment));
});

app.post("/gateway/payments/:paymentId/bank-approve", (req, res) => {
  const payment = payments.get(req.params.paymentId);
  if (!payment) return fail(res, 404, "PAYMENT_NOT_FOUND", "Payment not found");
  const order = orders.get(payment.gatewayOrderId);
  if (String(req.body?.otp || "") !== config.otp) {
    if (wantsJson(req)) return fail(res, 400, "INVALID_OTP", "OTP is not valid");
    return res.status(400).type("html").send("Invalid OTP. Test OTP is " + config.otp);
  }
  if (payment.status !== "PENDING") {
    if (wantsJson(req)) return fail(res, 409, "ALREADY_PROCESSED", `Payment is ${payment.status}`);
    return res.status(409).type("html").send("Payment is already " + payment.status);
  }
  payment.status = "SUCCESS";
  order.status = "SUCCESS";
  notifyBankResult(payment, order, "SUCCESS");
  const url = redirectUrl(payment, order, "SUCCESS");
  if (wantsJson(req)) {
    return res.json({
      status: "SUCCESS",
      paymentId: payment.paymentId,
      gatewayOrderId: order.gatewayOrderId,
      redirectUrl: url,
    });
  }
  return res.type("html").send(bankResultPage(payment, order, "SUCCESS", url, config.redirectCountdownSec));
});

app.post("/gateway/payments/:paymentId/bank-reject", (req, res) => {
  const payment = payments.get(req.params.paymentId);
  if (!payment) return fail(res, 404, "PAYMENT_NOT_FOUND", "Payment not found");
  const order = orders.get(payment.gatewayOrderId);
  if (payment.status !== "PENDING") {
    if (wantsJson(req)) return fail(res, 409, "ALREADY_PROCESSED", `Payment is ${payment.status}`);
    return res.status(409).type("html").send("Payment is already " + payment.status);
  }
  payment.status = "FAILED";
  payment.failureReason = req.body?.reason || "Declined by bank";
  order.status = "FAILED";
  notifyBankResult(payment, order, "FAILED");
  const url = redirectUrl(payment, order, "FAILED");
  if (wantsJson(req)) {
    return res.json({ status: "FAILED", paymentId: payment.paymentId, redirectUrl: url });
  }
  return res.type("html").send(bankResultPage(payment, order, "FAILED", url, config.redirectCountdownSec));
});

app.post("/gateway/payments/:paymentId/cancel", (req, res) => {
  const payment = payments.get(req.params.paymentId);
  if (!payment) return fail(res, 404, "PAYMENT_NOT_FOUND", "Payment not found");
  const order = orders.get(payment.gatewayOrderId);
  if (payment.status !== "PENDING") {
    if (wantsJson(req)) return fail(res, 409, "ALREADY_PROCESSED", `Payment is ${payment.status}`);
    return res.status(409).type("html").send("Payment is already " + payment.status);
  }
  payment.status = "CANCELLED";
  order.status = "CANCELLED";
  notifyBankResult(payment, order, "CANCELLED");
  const url = redirectUrl(payment, order, "CANCELLED");
  if (wantsJson(req)) {
    return res.json({ status: "CANCELLED", paymentId: payment.paymentId, redirectUrl: url });
  }
  return res.type("html").send(bankResultPage(payment, order, "CANCELLED", url, config.redirectCountdownSec));
});

// Status inquiry API, the source used by the Jaldi status inquiry job.
app.get("/gateway/payments/:id/status", (req, res) => {
  const id = req.params.id;
  const payment = payments.get(id) || latestPaymentForOrder(id);
  if (!payment) {
    const order = orders.get(id);
    if (!order) return fail(res, 404, "PAYMENT_NOT_FOUND", "Payment not found");
    return res.json(orderStatusBody(order));
  }
  const order = orders.get(payment.gatewayOrderId);
  return res.json(paymentStatusBody(payment, order));
});

app.get("/gateway/orders/:id/status", (req, res) => {
  const order = orders.get(req.params.id);
  if (!order) return fail(res, 404, "ORDER_NOT_FOUND", "Order not found");
  return res.json(orderStatusBody(order));
});

app.post("/gateway/refunds", (req, res) => {
  const body = req.body || {};
  const payment = payments.get(body.paymentId);
  if (!payment) return fail(res, 404, "PAYMENT_NOT_FOUND", "Payment not found");
  if (payment.status !== "SUCCESS") {
    return fail(res, 409, "REFUND_NOT_ALLOWED", "Only successful payments can be refunded");
  }
  const amount = Number(body.amount);
  if (!Number.isFinite(amount) || amount <= 0 || toPaise(amount) > toPaise(payment.amount)) {
    return fail(res, 400, "INVALID_AMOUNT", "Refund amount is not valid");
  }
  const refund = createRefund(payment, amount, body.reason);
  return res.status(201).json({
    refundId: refund.refundId,
    status: refund.status,
    paymentId: refund.paymentId,
    amount: refund.amount,
  });
});

app.get("/gateway/refunds/:id", (req, res) => {
  const refund = refunds.get(req.params.id);
  if (!refund) return fail(res, 404, "REFUND_NOT_FOUND", "Refund not found");
  return res.json(refund);
});

app.get("/gateway/admin", (req, res) => {
  const list = [...orders.values()]
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
    .map((order) => {
      const payment = latestPaymentForOrder(order.gatewayOrderId);
      return {
        gatewayOrderId: order.gatewayOrderId,
        orderId: order.orderId,
        amount: order.amount,
        paymentMethod: order.paymentMethod,
        status: payment ? payment.status : order.status,
        paymentId: payment?.paymentId || null,
      };
    });
  return res.type("html").send(adminPage({ orders: list, deliveries }));
});

app.get("/gateway/admin/state", (req, res) => {
  return res.json({
    orders: [...orders.values()],
    payments: [...payments.values()],
    refunds: [...refunds.values()],
    deliveries,
    config,
    banks,
  });
});

app.post("/gateway/admin/cases/:gatewayOrderId/:caseNo", async (req, res) => {
  const result = await runCase(req.params.gatewayOrderId, req.params.caseNo);
  if (!result.ok) return fail(res, result.status || 400, "CASE_FAILED", result.error);
  if (wantsJson(req)) return res.json(result);
  return res.redirect("/gateway/admin");
});

app.use((req, res) => fail(res, 404, "NOT_FOUND", "Route not found"));

app.listen(config.port, "127.0.0.1", () => {
  console.log(`[gateway] mock payment gateway on http://127.0.0.1:${config.port}`);
  console.log(`[gateway] admin page ${config.baseUrl}/gateway/admin`);
});
