import { banks, config, cards, upiIds } from "./store.js";

function esc(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function money(value) {
  return `INR ${Number(value).toFixed(2)}`;
}

function layout(title, body) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<style>
  * { box-sizing: border-box; }
  body { font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; margin: 0; background: #f2f4f8; color: #16181d; }
  .topbar { background: #101828; color: #fff; padding: 14px 24px; display: flex; align-items: center; justify-content: space-between; }
  .brand { display: flex; align-items: center; gap: 10px; font-weight: 700; font-size: 16px; }
  .brand .mark { width: 30px; height: 30px; border-radius: 8px; background: linear-gradient(135deg, #2563eb, #16a34a); display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 800; }
  .secure { font-size: 12px; color: #98a2b3; display: flex; align-items: center; gap: 6px; }
  .secure .dot { width: 8px; height: 8px; border-radius: 50%; background: #16a34a; }
  .wrap { max-width: 560px; margin: 32px auto 48px; padding: 0 16px; }
  .card { background: #fff; border: 1px solid #e4e7ec; border-radius: 14px; padding: 24px; margin-bottom: 16px; box-shadow: 0 1px 2px rgba(16, 24, 40, 0.06); }
  h1 { font-size: 21px; margin: 0 0 6px; }
  h2 { font-size: 15px; margin: 0 0 12px; color: #344054; text-transform: uppercase; letter-spacing: 0.4px; }
  .merchant { display: flex; align-items: center; gap: 12px; margin-bottom: 14px; }
  .merchant .logo { width: 42px; height: 42px; border-radius: 10px; background: #eef2ff; color: #3538cd; display: flex; align-items: center; justify-content: center; font-weight: 800; }
  .amount { font-size: 30px; font-weight: 700; margin: 6px 0 2px; }
  .muted { color: #667085; font-size: 13px; margin: 2px 0; }
  .chip { display: inline-block; padding: 4px 12px; border-radius: 999px; background: #eef2ff; color: #3538cd; font-size: 12px; font-weight: 600; }
  .row { display: flex; gap: 10px; flex-wrap: wrap; align-items: center; margin: 10px 0; }
  .divider { border: 0; border-top: 1px solid #e4e7ec; margin: 16px 0; }
  button { background: #2563eb; color: #fff; border: 0; border-radius: 9px; padding: 11px 16px; cursor: pointer; font-size: 14px; font-weight: 600; }
  button:hover { background: #1d4ed8; }
  button.gray { background: #f2f4f7; color: #344054; border: 1px solid #d0d5dd; }
  button.gray:hover { background: #e4e7ec; }
  button.red { background: #dc2626; }
  button.red:hover { background: #b91c1c; }
  button.green { background: #16a34a; }
  button.green:hover { background: #15803d; }
  button.block { width: 100%; }
  input { padding: 10px 12px; border: 1px solid #d0d5dd; border-radius: 9px; font-size: 14px; width: 100%; }
  input:focus { outline: 2px solid #2563eb33; border-color: #2563eb; }
  input.otp { font-size: 22px; letter-spacing: 10px; text-align: center; font-weight: 700; }
  table { width: 100%; border-collapse: collapse; font-size: 13px; }
  th, td { text-align: left; padding: 8px 10px; border-bottom: 1px solid #eef0f6; vertical-align: top; }
  th { color: #667085; font-weight: 500; width: 42%; }
  .icon { width: 64px; height: 64px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 30px; margin: 0 auto 12px; }
  .icon.ok { background: #e8f7ee; color: #16a34a; }
  .icon.bad { background: #fdecec; color: #dc2626; }
  .center { text-align: center; }
  .countbar { height: 6px; background: #e5e7eb; border-radius: 999px; overflow: hidden; margin: 14px 0 6px; }
  .countbar .fill { height: 100%; background: #16a34a; width: 100%; }
  pre { background: #0f172a; color: #d6e4ff; padding: 12px; border-radius: 10px; overflow: auto; font-size: 12px; max-height: 220px; }
  .foot { text-align: center; color: #98a2b3; font-size: 12px; margin-top: 8px; }
</style>
</head>
<body>
<div class="topbar">
  <div class="brand"><span class="mark">JB</span> Jaldi Bank</div>
  <div class="secure"><span class="dot"></span> Secure payment gateway</div>
</div>
<div class="wrap">${body}
<div class="foot">Mock gateway for the Jaldi payment demo. No real money is moved.</div>
</div>
</body>
</html>`;
}

export function checkoutPage(order) {
  const methodButton = (method, detail, label) => `
    <form method="post" action="/gateway/payments/${esc(order.gatewayOrderId)}/pay" class="row">
      <input type="hidden" name="method" value="${esc(method)}">
      <input type="hidden" name="detail" value="${esc(detail)}">
      <button type="submit" class="gray">${esc(label)}</button>
    </form>`;
  const body = `
  <div class="card">
    <div class="merchant">
      <div class="logo">J</div>
      <div>
        <strong>Jaldi Quick Commerce Pvt Ltd</strong>
        <p class="muted">Order ${esc(order.orderId)} &middot; Gateway order ${esc(order.gatewayOrderId)}</p>
      </div>
    </div>
    <div class="amount">${esc(money(order.amount))}</div>
    <p class="muted">Choose a payment method to continue.</p>
  </div>
  <div class="card">
    <h2>UPI</h2>
    ${upiIds.map((id) => methodButton("UPI", id, `Pay with ${id}`)).join("")}
    <hr class="divider">
    <h2>Card</h2>
    ${cards.map((c) => methodButton("CARD", c.number, `${c.brand} ${c.number.slice(-4)} (${c.expiry})`)).join("")}
    <hr class="divider">
    <h2>Netbanking</h2>
    ${banks.map((b) => methodButton("NETBANKING", b.code, b.name)).join("")}
  </div>`;
  return layout("Jaldi Bank Checkout", body);
}

export function bankPage(order, payment) {
  const body = `
  <div class="card">
    <div class="merchant">
      <div class="logo">J</div>
      <div>
        <strong>Jaldi Quick Commerce Pvt Ltd</strong>
        <p class="muted">${esc(payment.method)} ${payment.detail ? `&middot; ${esc(payment.detail)}` : ""}</p>
      </div>
    </div>
    <div class="amount">${esc(money(payment.amount))}</div>
    <p class="muted">Payment ${esc(payment.paymentId)} &middot; Txn ${esc(payment.txnId)}</p>
  </div>
  <div class="card">
    <h2>Verify with OTP</h2>
    <p class="muted">Enter the 6 digit OTP sent to your registered mobile number.</p>
    <form method="post" action="/gateway/payments/${esc(payment.paymentId)}/bank-approve">
      <input class="otp" name="otp" placeholder="______" maxlength="6" inputmode="numeric" autocomplete="one-time-code" required>
      <div style="height: 12px"></div>
      <button type="submit" class="green block">Pay ${esc(money(payment.amount))}</button>
    </form>
    <div style="height: 10px"></div>
    <form method="post" action="/gateway/payments/${esc(payment.paymentId)}/cancel">
      <button type="submit" class="gray block">Cancel payment</button>
    </form>
    <p class="muted center" style="margin-top: 12px">Test OTP: <strong>${esc(config.otp)}</strong></p>
  </div>`;
  return layout("Jaldi Bank", body);
}

function detailsTable(payment, order) {
  return `<table>
    <tr><th>Transaction ID</th><td>${esc(payment.txnId)}</td></tr>
    <tr><th>Payment ID</th><td>${esc(payment.paymentId)}</td></tr>
    <tr><th>Merchant order</th><td>${esc(order.orderId)}</td></tr>
    <tr><th>Gateway order</th><td>${esc(order.gatewayOrderId)}</td></tr>
    <tr><th>Method</th><td>${esc(payment.method)} ${payment.detail ? esc(payment.detail) : ""}</td></tr>
    <tr><th>Date</th><td>${esc(new Date().toLocaleString("en-IN"))}</td></tr>
  </table>`;
}

export function bankResultPage(payment, order, kind, redirectUrlValue, countdownSec) {
  const ok = kind === "SUCCESS";
  const title = ok ? "Payment successful" : kind === "CANCELLED" ? "Payment cancelled" : "Payment failed";
  const countdown = ok
    ? `<p class="muted center">Redirecting to merchant application in <strong id="countdown">${countdownSec}</strong> s</p>
  <div class="countbar"><div class="fill" id="fill"></div></div>
  <script>
    (function () {
      var total = ${countdownSec};
      var left = total;
      var target = ${JSON.stringify(redirectUrlValue)};
      var el = document.getElementById("countdown");
      var fill = document.getElementById("fill");
      var timer = setInterval(function () {
        left -= 1;
        if (el) el.textContent = String(Math.max(left, 0));
        if (fill) fill.style.width = Math.max((left / total) * 100, 0) + "%";
        if (left <= 0) {
          clearInterval(timer);
          window.location.href = target;
        }
      }, 1000);
    })();
  </script>`
    : "";
  const retry = ok
    ? ""
    : `<form method="post" action="/gateway/payments/${esc(payment.paymentId)}/pay">
        <button type="submit" class="gray block">Try payment again</button>
       </form>`;
  const body = `
  <div class="card center">
    <div class="icon ${ok ? "ok" : "bad"}">${ok ? "&#10003;" : "&#10005;"}</div>
    <h1>${esc(title)}</h1>
    <p class="muted">${ok ? "The money was debited and the order is confirmed." : esc(payment.failureReason || "The payment was not completed. Your order is still unpaid.")}</p>
    <div class="amount">${esc(money(payment.amount))}</div>
    <span class="chip">${esc(payment.status)}</span>
    ${countdown}
    <hr class="divider">
    ${detailsTable(payment, order)}
    <div style="height: 14px"></div>
    ${ok ? `<button class="green block" onclick="window.location.href=${JSON.stringify(redirectUrlValue)}">Redirect now</button>` : retry}
    <div style="height: 10px"></div>
    <button class="gray block" onclick="window.location.href=${JSON.stringify(redirectUrlValue)}">Back to merchant</button>
  </div>`;
  return layout("Jaldi Bank Result", body);
}

export function adminPage(data) {
  const caseButtons = (gatewayOrderId) =>
    Array.from({ length: 10 }, (_, i) => i + 1)
      .map(
        (n) =>
          `<button class="gray" onclick="runCase('${esc(gatewayOrderId)}', ${n})">Case ${n}</button>`,
      )
      .join(" ");

  const orderRows = data.orders
    .map(
      (order) => `<tr>
        <td>${esc(order.gatewayOrderId)}<br><span class="muted">order ${esc(order.orderId)}</span></td>
        <td>${Number(order.amount).toFixed(2)}<br><span class="muted">${esc(order.paymentMethod)}</span></td>
        <td><span class="chip">${esc(order.status)}</span><br><span class="muted">${esc(order.paymentId || "no payment")}</span></td>
        <td>${caseButtons(order.gatewayOrderId)}</td>
      </tr>`,
    )
    .join("");

  const deliveryRows = data.deliveries
    .slice(0, 20)
    .map(
      (d) => `<tr>
        <td>${esc(d.event)}</td>
        <td>${esc(d.paymentId)}</td>
        <td>${esc(d.signedWith)}</td>
        <td>${esc(d.httpStatus ?? d.error ?? "pending")}</td>
        <td>${esc(d.sentAt)}</td>
      </tr>`,
    )
    .join("");

  const body = `
  <div class="card">
    <h1>Gateway Admin</h1>
    <p class="muted">Merchant ${esc(config.merchantId)} &middot; OTP ${esc(config.otp)} &middot; webhook delay ${config.webhookDelayMs}ms</p>
    <div class="row">
      <button class="gray" onclick="window.location.reload()">Refresh</button>
    </div>
  </div>
  <div class="card">
    <h2>Test cases</h2>
    <p class="muted">Case 1 success, 2 failed, 3 cancel, 4 debited then bank failed, 5 delayed webhook, 6 no webhook, 7 duplicate webhook x3, 8 fake signature, 9 legacy URL, 10 late webhook with redirect first.</p>
    <table>
      <tr><th>Order</th><th>Amount</th><th>Status</th><th>Run a case</th></tr>
      ${orderRows || "<tr><td colspan='4'>No orders yet</td></tr>"}
    </table>
  </div>
  <div class="card">
    <h2>Recent webhook deliveries</h2>
    <table>
      <tr><th>Event</th><th>Payment</th><th>Signed</th><th>Result</th><th>Sent</th></tr>
      ${deliveryRows || "<tr><td colspan='5'>No webhooks yet</td></tr>"}
    </table>
  </div>
  <div class="card">
    <h2>Last result</h2>
    <pre id="result">Click a case button to see the response here.</pre>
  </div>
  <script>
    async function runCase(gatewayOrderId, caseNo) {
      const res = await fetch('/gateway/admin/cases/' + gatewayOrderId + '/' + caseNo + '?json=1', { method: 'POST' });
      const text = await res.text();
      document.getElementById('result').textContent = text;
      setTimeout(() => window.location.reload(), 1500);
    }
  </script>`;
  return layout("Jaldi Mock Gateway Admin", body);
}