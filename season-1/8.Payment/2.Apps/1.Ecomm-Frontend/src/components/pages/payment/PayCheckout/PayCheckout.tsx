import { useEffect, useState } from "react";
import {
  createPayment,
  getOrder,
  listActiveGateways,
} from "@/services/payment";
import type { PayGateway, PayOrder } from "@/services/payment";
import { PayHeader } from "../PayHeader";
import {
  errorText,
  formatMoney,
  newIdempotencyKey,
  usePaySession,
  type PayPageProps,
} from "../payShared";
import styles from "../pay.module.css";

const METHODS = ["UPI", "CARD", "NETBANKING", "WALLET"];

export function PayCheckout({ onNavigate, params }: PayPageProps) {
  const session = usePaySession(onNavigate);
  const token = session?.access_token ?? "";
  const orderId = Number(params?.orderId);
  const [order, setOrder] = useState<PayOrder | null>(null);
  const [gateways, setGateways] = useState<PayGateway[]>([]);
  const [gatewayCode, setGatewayCode] = useState("");
  const [method, setMethod] = useState("UPI");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    if (!token || !Number.isFinite(orderId)) return;
    let cancelled = false;
    setLoading(true);
    setError("");
    Promise.all([getOrder(token, orderId), listActiveGateways(token)])
      .then(([orderData, gatewayList]) => {
        if (cancelled) return;
        setOrder(orderData);
        setGateways(gatewayList);
        setGatewayCode((current) => current || gatewayList[0]?.code || "");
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

  async function handlePay() {
    if (!token || !order) return;
    setError("");
    setPaying(true);
    try {
      const payment = await createPayment(
        token,
        {
          order_id: order.id,
          gateway_code: gatewayCode || undefined,
          payment_method: method,
          return_url: `${window.location.origin}/pay/return`,
          metadata: { source: "CHECKOUT_PAGE", campaign: "WEB", latitude: 26.5, longitude: 78 },
        },
        newIdempotencyKey(`pay-${order.id}`),
      );
      if (payment.checkout_url) {
        window.location.href = payment.checkout_url;
        return;
      }
      onNavigate(`/pay/processing/${payment.payment_id}`);
    } catch (caught) {
      setError(errorText(caught));
      setPaying(false);
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.wrap}>
        <PayHeader onNavigate={onNavigate} session={session} />
        {error ? <div className={styles.err}>{error}</div> : null}
        {!order ? (
          <div className={styles.card}>
            <p className={styles.muted}>{loading ? "Loading checkout..." : "Order not loaded."}</p>
          </div>
        ) : (
          <div className={styles.card}>
            <h1 className={styles.title}>Checkout order #{order.id}</h1>
            <div className={styles.infoBox}>
              Amount is taken from the server order. The gateway page opens next, followed by bank
              approval with OTP 123456.
            </div>
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Item</th>
                    <th>Qty</th>
                    <th>Price</th>
                    <th>Delivery</th>
                    <th>Tax</th>
                  </tr>
                </thead>
                <tbody>
                  {order.items.map((item) => (
                    <tr key={item.id}>
                      <td>{item.product_name}</td>
                      <td>{item.quantity}</td>
                      <td>{formatMoney(item.price, order.currency)}</td>
                      <td>{formatMoney(item.delivery_charge, order.currency)}</td>
                      <td>{formatMoney(item.tax_amount, order.currency)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className={styles.totalRow}>
              <span>Payable total</span>
              <span>{formatMoney(order.total_amount, order.currency)}</span>
            </div>

            <div className={styles.row} style={{ marginTop: 16 }}>
              <div className={styles.field}>
                <label className={styles.label} htmlFor="checkout-gateway">
                  Gateway
                </label>
                <select
                  id="checkout-gateway"
                  className={styles.select}
                  value={gatewayCode}
                  onChange={(event) => setGatewayCode(event.target.value)}
                >
                  {gateways.map((gateway) => (
                    <option key={gateway.id} value={gateway.code}>
                      {gateway.name} ({gateway.mode})
                    </option>
                  ))}
                </select>
              </div>
              <div className={styles.field}>
                <label className={styles.label} htmlFor="checkout-method">
                  Payment method
                </label>
                <select
                  id="checkout-method"
                  className={styles.select}
                  value={method}
                  onChange={(event) => setMethod(event.target.value)}
                >
                  {METHODS.map((value) => (
                    <option key={value} value={value}>
                      {value}
                    </option>
                  ))}
                </select>
              </div>
              <button
                className={styles.btnPrimary}
                onClick={handlePay}
                disabled={paying || !gatewayCode || order.status === "PAID"}
              >
                {paying ? "Creating payment..." : "Pay securely"}
              </button>
              <button className={styles.btn} onClick={() => onNavigate(`/pay/orders/${order.id}`)}>
                Cancel
              </button>
            </div>
            {order.status === "PAID" ? (
              <p className={styles.muted}>This order is already paid.</p>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}
