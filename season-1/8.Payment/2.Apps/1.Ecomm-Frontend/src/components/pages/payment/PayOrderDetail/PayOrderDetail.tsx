import { useEffect, useState } from "react";
import {
  getOrder,
  getOrderHistory,
  getOrderReceipt,
  retryPayment,
} from "@/services/payment";
import type { PayOrder, PayOrderHistory } from "@/services/payment";
import { PayHeader } from "../PayHeader";
import {
  errorText,
  formatMoney,
  newIdempotencyKey,
  shortTime,
  statusTone,
  usePaySession,
  type PayPageProps,
} from "../payShared";
import styles from "../pay.module.css";

export function PayOrderDetail({ onNavigate, params }: PayPageProps) {
  const session = usePaySession(onNavigate);
  const token = session?.access_token ?? "";
  const orderId = Number(params?.orderId);
  const [order, setOrder] = useState<PayOrder | null>(null);
  const [history, setHistory] = useState<PayOrderHistory | null>(null);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!token || !Number.isFinite(orderId)) return;
    let cancelled = false;
    setLoading(true);
    setError("");
    Promise.all([getOrder(token, orderId), getOrderHistory(token, orderId)])
      .then(([orderData, historyData]) => {
        if (cancelled) return;
        setOrder(orderData);
        setHistory(historyData);
      })
      .catch((caught) => {
        if (!cancelled) setError(errorText(caught));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [token, orderId]);

  async function handleRetry() {
    if (!token || !order?.latest_payment) return;
    setError("");
    setInfo("");
    setLoading(true);
    try {
      const payment = await retryPayment(
        token,
        order.latest_payment.id,
        newIdempotencyKey(`retry-${order.latest_payment.id}`),
      );
      if (payment.checkout_url) {
        window.location.href = payment.checkout_url;
        return;
      }
      onNavigate(`/pay/processing/${payment.payment_id}`);
    } catch (caught) {
      setError(errorText(caught));
      setLoading(false);
    }
  }

  async function handleReceipt() {
    if (!token || !order) return;
    setError("");
    try {
      const receipt = await getOrderReceipt(token, order.id);
      const blob = new Blob([receipt.text], { type: "text/html;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = receipt.filename ?? `receipt-${order.id}.html`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
      setInfo("Receipt downloaded.");
    } catch (caught) {
      setError(errorText(caught));
    }
  }

  const latest = order?.latest_payment ?? null;
  const pendingPayment = latest && ["INITIATED", "PENDING"].includes(latest.status);
  const retryable = latest && ["FAILED", "CANCELLED", "EXPIRED"].includes(latest.status);

  return (
    <div className={styles.page}>
      <div className={styles.wrap}>
        <PayHeader onNavigate={onNavigate} session={session} />
        {error ? <div className={styles.err}>{error}</div> : null}
        {info ? <div className={styles.ok}>{info}</div> : null}
        {!order ? (
          <div className={styles.card}>
            <p className={styles.muted}>{loading ? "Loading order..." : "Order not loaded."}</p>
          </div>
        ) : (
          <>
            <div className={styles.card}>
              <h1 className={styles.title}>Order #{order.id}</h1>
              <div className={styles.row}>
                <span className={statusTone(order.status)}>{order.status}</span>
                <span className={styles.muted}>Created {shortTime(order.created_at)}</span>
              </div>
              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Qty</th>
                      <th>Price</th>
                      <th>Delivery</th>
                      <th>Tax</th>
                      <th>Line total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {order.items.map((item) => {
                      const line =
                        Number(item.price) * item.quantity +
                        Number(item.delivery_charge) +
                        Number(item.tax_amount);
                      return (
                        <tr key={item.id}>
                          <td>{item.product_name}</td>
                          <td>{item.quantity}</td>
                          <td>{formatMoney(item.price, order.currency)}</td>
                          <td>{formatMoney(item.delivery_charge, order.currency)}</td>
                          <td>{formatMoney(item.tax_amount, order.currency)}</td>
                          <td>{formatMoney(line, order.currency)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <div className={styles.totalRow}>
                <span>Total</span>
                <span>{formatMoney(order.total_amount, order.currency)}</span>
              </div>
              <div className={styles.row} style={{ marginTop: 12 }}>
                {order.status === "PENDING" ? (
                  <button className={styles.btnPrimary} onClick={() => onNavigate(`/pay/checkout/${order.id}`)}>
                    Pay now
                  </button>
                ) : null}
                {pendingPayment && latest ? (
                  <button className={styles.btn} onClick={() => onNavigate(`/pay/processing/${latest.id}`)}>
                    Payment in progress
                  </button>
                ) : null}
                {retryable ? (
                  <button className={styles.btnPrimary} onClick={handleRetry} disabled={loading}>
                    Retry payment
                  </button>
                ) : null}
                {order.status === "PAID" ? (
                  <button className={styles.btnPrimary} onClick={handleReceipt}>
                    Download receipt
                  </button>
                ) : null}
                <button className={styles.btn} onClick={() => onNavigate("/pay/orders")}>
                  Back to orders
                </button>
              </div>
            </div>

            <div className={styles.card}>
              <h2 className={styles.subTitle}>Latest payment</h2>
              {latest ? (
                <div className={styles.detailGrid}>
                  <div>
                    <div className={styles.muted}>Payment id</div>
                    <div>#{latest.id}</div>
                  </div>
                  <div>
                    <div className={styles.muted}>Status</div>
                    <div>
                      <span className={statusTone(latest.status)}>{latest.status}</span>
                    </div>
                  </div>
                  <div>
                    <div className={styles.muted}>Method</div>
                    <div>{latest.payment_method}</div>
                  </div>
                  <div>
                    <div className={styles.muted}>Gateway</div>
                    <div>
                      {latest.gateway_name} ({latest.gateway_code})
                    </div>
                  </div>
                  <div>
                    <div className={styles.muted}>Amount</div>
                    <div>{formatMoney(latest.amount, order.currency)}</div>
                  </div>
                  <div>
                    <div className={styles.muted}>Failure</div>
                    <div>{latest.failure_code || "-"}</div>
                  </div>
                </div>
              ) : (
                <p className={styles.muted}>No payment yet.</p>
              )}
              {latest?.failure_reason ? (
                <p className={styles.muted}>Reason: {latest.failure_reason}</p>
              ) : null}
            </div>

            <div className={styles.card}>
              <h2 className={styles.subTitle}>Payment history</h2>
              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Payment</th>
                      <th>Change</th>
                      <th>Changed by</th>
                      <th>Reason</th>
                      <th>Gateway</th>
                      <th>Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {history?.history.map((row) => (
                      <tr key={row.id}>
                        <td>#{row.payment_id}</td>
                        <td>
                          {row.old_status ?? "-"} to {row.new_status}
                        </td>
                        <td>{row.changed_by}</td>
                        <td>{row.reason ?? "-"}</td>
                        <td>{row.gateway_code}</td>
                        <td>{shortTime(row.created_at)}</td>
                      </tr>
                    ))}
                    {!history?.history.length ? (
                      <tr>
                        <td colSpan={6} className={styles.muted}>
                          No history yet.
                        </td>
                      </tr>
                    ) : null}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
