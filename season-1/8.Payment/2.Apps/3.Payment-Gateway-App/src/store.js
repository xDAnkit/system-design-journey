// In-memory store for the mock payment gateway. No database.

export const config = {
  port: Number(process.env.PORT || 8001),
  baseUrl: process.env.BASE_URL || `http://127.0.0.1:${process.env.PORT || 8001}`,
  merchantId: "jaldi_merchant",
  apiKey: "jaldi_api_key",
  secretKey: "jaldi_secret_key",
  webhookSecret: "jaldi_webhook_secret",
  otp: "123456",
  webhookDelayMs: Number(process.env.GATEWAY_DELAY_MS || 10000),
  redirectDelayMs: Number(process.env.REDIRECT_DELAY_MS || 60000),
  lateSuccessMs: Number(process.env.LATE_SUCCESS_MS || 2000),
  // Countdown shown on the bank success page before redirecting to the merchant.
  redirectCountdownSec: Number(process.env.REDIRECT_COUNTDOWN_SEC || 5),
};

export const banks = [
  { code: "HDFC", name: "HDFC Bank" },
  { code: "SBI", name: "State Bank of India" },
  { code: "ICICI", name: "ICICI Bank" },
];

export const upiIds = ["jaldi@upi", "user@okbank"];

export const cards = [{ number: "4111111111111111", brand: "Visa", expiry: "12/29" }];

// The store is in memory and resets on restart. Seeding the sequences from the
// boot time keeps new gateway ids from colliding with ids already saved by the backend.
const bootOffset = Math.floor(Date.now() / 1000) % 800000;
let orderSeq = 1000000 + bootOffset;
let paymentSeq = 5000000 + bootOffset;
let txnSeq = 9000000 + bootOffset;
let refundSeq = 300000 + bootOffset;

export const orders = new Map();
export const payments = new Map();
export const refunds = new Map();
export const deliveries = [];

export function createOrder(input) {
  orderSeq += 1;
  const gatewayOrderId = `gw_order_${orderSeq}`;
  const order = {
    gatewayOrderId,
    orderId: input.orderId,
    reference: input.reference ?? null,
    amount: Number(input.amount),
    currency: input.currency || "INR",
    paymentMethod: input.paymentMethod || "UPI",
    callbackUrl: input.callbackUrl,
    webhookUrl: input.webhookUrl,
    legacyWebhookUrl: input.legacyWebhookUrl || null,
    breakup: input.breakup ?? null,
    status: "CREATED",
    latestPaymentId: null,
    createdAt: new Date().toISOString(),
  };
  orders.set(gatewayOrderId, order);
  return order;
}

export function createPayment(order, method, detail) {
  paymentSeq += 1;
  txnSeq += 1;
  const paymentId = `pay_${paymentSeq}`;
  const payment = {
    paymentId,
    txnId: `txn_${txnSeq}`,
    gatewayOrderId: order.gatewayOrderId,
    orderId: order.orderId,
    amount: order.amount,
    method: method || order.paymentMethod || "UPI",
    detail: detail || "",
    status: "PENDING",
    failureReason: null,
    caseNo: null,
    statusApiPendingUntil: null,
    createdAt: new Date().toISOString(),
  };
  payments.set(paymentId, payment);
  order.latestPaymentId = paymentId;
  order.status = "PENDING";
  return payment;
}

export function latestPaymentForOrder(gatewayOrderId) {
  const order = orders.get(gatewayOrderId);
  if (!order || !order.latestPaymentId) return null;
  return payments.get(order.latestPaymentId) || null;
}

/** What the status inquiry API reports for a payment. */
export function effectiveStatus(payment) {
  if (!payment) return "PENDING";
  if (payment.statusApiPendingUntil && Date.now() < payment.statusApiPendingUntil) {
    return "PENDING";
  }
  return payment.status;
}

export function createRefund(payment, amount, reason) {
  refundSeq += 1;
  const refundId = `rfnd_${refundSeq}`;
  const refund = {
    refundId,
    paymentId: payment.paymentId,
    amount: Number(amount),
    reason: reason || "Merchant refund",
    status: "SUCCESS",
    createdAt: new Date().toISOString(),
  };
  refunds.set(refundId, refund);
  return refund;
}
