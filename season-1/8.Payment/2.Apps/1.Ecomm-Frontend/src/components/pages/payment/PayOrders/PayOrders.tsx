import { useEffect, useState } from "react";
import { createOrder, listOrders } from "@/services/payment";
import type { PayListMeta, PayOrderListItem } from "@/services/payment";
import { PayHeader } from "../PayHeader";
import { errorText, formatMoney, shortTime, statusTone, usePaySession, type PayPageProps } from "../payShared";
import styles from "../pay.module.css";

export function PayOrders({ onNavigate }: PayPageProps) {
  const session = usePaySession(onNavigate);
  const token = session?.access_token ?? "";
  const [orders, setOrders] = useState<PayOrderListItem[]>([]);
  const [meta, setMeta] = useState<PayListMeta | null>(null);
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [refresh, setRefresh] = useState(0);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    setLoading(true);
    setError("");
    listOrders(token, { status: status || undefined, page, limit: 20 })
      .then((response) => {
        if (cancelled) return;
        setOrders(response.data);
        setMeta(response.meta ?? null);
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
  }, [token, status, page, refresh]);

  async function handleCreateDemoOrder() {
    if (!token) return;
    setError("");
    setLoading(true);
    try {
      const order = await createOrder(token, [
        { product_name: "Jaldi Demo Item", quantity: 1, price: 499, delivery_charge: 20, tax_amount: 25 },
      ]);
      onNavigate(`/pay/orders/${order.id}`);
    } catch (caught) {
      setError(errorText(caught));
      setLoading(false);
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.wrap}>
        <PayHeader onNavigate={onNavigate} session={session} />
        <div className={styles.card}>
          <h1 className={styles.title}>My orders</h1>
          {error ? <div className={styles.err}>{error}</div> : null}
          <div className={styles.row}>
            <div className={styles.field}>
              <label className={styles.label} htmlFor="order-status">
                Order status
              </label>
              <select
                id="order-status"
                className={styles.select}
                value={status}
                onChange={(event) => {
                  setStatus(event.target.value);
                  setPage(1);
                }}
              >
                <option value="">All</option>
                <option value="PENDING">PENDING</option>
                <option value="PAID">PAID</option>
                <option value="CANCELLED">CANCELLED</option>
                <option value="FAILED">FAILED</option>
              </select>
            </div>
            <button className={styles.btnPrimary} onClick={handleCreateDemoOrder} disabled={!token || loading}>
              Create demo order
            </button>
            <button className={styles.btn} onClick={() => setRefresh((value) => value + 1)} disabled={loading}>
              Refresh
            </button>
          </div>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Order status</th>
                  <th>Last payment</th>
                  <th>Paid via</th>
                  <th>Created</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td>#{order.id}</td>
                    <td>
                      {order.first_item ?? "-"}
                      {order.item_count > 1 ? ` +${order.item_count - 1} more` : ""}
                    </td>
                    <td>{formatMoney(order.total_amount, order.currency)}</td>
                    <td>
                      <span className={statusTone(order.status)}>{order.status}</span>
                    </td>
                    <td>
                      {order.last_payment_status ? (
                        <span className={statusTone(order.last_payment_status)}>
                          {order.last_payment_status}
                        </span>
                      ) : (
                        "-"
                      )}
                    </td>
                    <td>
                      {order.paid_via ? (
                        <span className={styles.pill}>{order.paid_via}</span>
                      ) : (
                        "-"
                      )}
                    </td>
                    <td>{shortTime(order.created_at)}</td>
                    <td>
                      <button className={styles.btn} onClick={() => onNavigate(`/pay/orders/${order.id}`)}>
                        View
                      </button>
                    </td>
                  </tr>
                ))}
                {!orders.length && !loading ? (
                  <tr>
                    <td colSpan={8} className={styles.muted}>
                      No orders found.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
          {meta ? (
            <div className={styles.pager}>
              <button className={styles.btn} disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>
                Previous
              </button>
              <span className={styles.muted}>
                Page {meta.page} of {meta.pages || 1} ({meta.total} orders)
              </span>
              <button
                className={styles.btn}
                disabled={page >= (meta.pages || 1)}
                onClick={() => setPage((value) => value + 1)}
              >
                Next
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
