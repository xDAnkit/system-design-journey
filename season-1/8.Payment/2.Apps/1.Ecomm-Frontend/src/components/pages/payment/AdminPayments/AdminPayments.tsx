import { useEffect, useState, type FormEvent } from "react";
import { getAdminPaymentDetail, listAdminPayments } from "@/services/payment";
import type {
  AdminPaymentDetailData,
  AdminPaymentRow,
  PayListMeta,
} from "@/services/payment";
import { PayHeader } from "../PayHeader";
import {
  errorText,
  formatMoney,
  shortTime,
  statusTone,
  usePaySession,
  type PayPageProps,
} from "../payShared";
import styles from "../pay.module.css";

export function AdminPayments({ onNavigate }: PayPageProps) {
  const session = usePaySession(onNavigate, true);
  const token = session?.access_token ?? "";
  const [rows, setRows] = useState<AdminPaymentRow[]>([]);
  const [meta, setMeta] = useState<PayListMeta | null>(null);
  const [status, setStatus] = useState("");
  const [gateway, setGateway] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [detail, setDetail] = useState<AdminPaymentDetailData | null>(null);

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    setLoading(true);
    setError("");
    listAdminPayments(token, {
      status: status || undefined,
      gateway: gateway || undefined,
      q: search || undefined,
      page,
      limit: 20,
    })
      .then((response) => {
        if (cancelled) return;
        setRows(response.data);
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
  }, [token, status, gateway, search, page, reloadKey]);

  function handleSearch(event: FormEvent) {
    event.preventDefault();
    setPage(1);
    setReloadKey((value) => value + 1);
  }

  async function openDetail(paymentId: number) {
    if (!token) return;
    setError("");
    try {
      const data = await getAdminPaymentDetail(token, paymentId);
      setDetail(data);
    } catch (caught) {
      setError(errorText(caught));
    }
  }

  const payment = detail?.payment ?? null;

  return (
    <div className={styles.page}>
      <div className={styles.wrap}>
        <PayHeader onNavigate={onNavigate} session={session} />
        {error ? <div className={styles.err}>{error}</div> : null}

        <div className={styles.card}>
          <h1 className={styles.title}>All payments</h1>
          <form className={styles.row} onSubmit={handleSearch}>
            <div className={styles.field}>
              <label className={styles.label} htmlFor="pay-filter-status">
                Status
              </label>
              <select
                id="pay-filter-status"
                className={styles.select}
                value={status}
                onChange={(event) => {
                  setStatus(event.target.value);
                  setPage(1);
                }}
              >
                <option value="">All</option>
                <option value="SUCCESS">SUCCESS</option>
                <option value="PENDING">PENDING</option>
                <option value="INITIATED">INITIATED</option>
                <option value="FAILED">FAILED</option>
                <option value="CANCELLED">CANCELLED</option>
                <option value="EXPIRED">EXPIRED</option>
              </select>
            </div>
            <div className={styles.field}>
              <label className={styles.label} htmlFor="pay-filter-gateway">
                Gateway
              </label>
              <input
                id="pay-filter-gateway"
                className={styles.input}
                value={gateway}
                onChange={(event) => setGateway(event.target.value)}
                placeholder="RAZORPAY"
              />
            </div>
            <div className={styles.field}>
              <label className={styles.label} htmlFor="pay-filter-q">
                Search payment or order id
              </label>
              <input
                id="pay-filter-q"
                className={styles.input}
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="101 or pay_..."
              />
            </div>
            <button className={styles.btnPrimary} type="submit" disabled={loading}>
              Search
            </button>
          </form>

          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Payment</th>
                  <th>Order</th>
                  <th>User</th>
                  <th>App</th>
                  <th>Gateway</th>
                  <th>Method</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.id}>
                    <td>#{row.id}</td>
                    <td>#{row.order_id}</td>
                    <td>{row.user_email}</td>
                    <td>
                      {row.app_code} {row.app_version}
                    </td>
                    <td>{row.gateway_code}</td>
                    <td>{row.payment_method}</td>
                    <td>{formatMoney(row.amount, row.currency)}</td>
                    <td>
                      <span className={statusTone(row.status)}>{row.status}</span>
                    </td>
                    <td>{shortTime(row.created_at)}</td>
                    <td>
                      <button className={styles.btn} onClick={() => openDetail(row.id)}>
                        Details
                      </button>
                    </td>
                  </tr>
                ))}
                {!rows.length && !loading ? (
                  <tr>
                    <td colSpan={10} className={styles.muted}>
                      No payments found.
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
                Page {meta.page} of {meta.pages || 1} ({meta.total} payments)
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

        {detail && payment ? (
          <div className={styles.card}>
            <div className={styles.row} style={{ justifyContent: "space-between" }}>
              <h2 className={styles.subTitle}>Payment #{payment.id} details</h2>
              <button className={styles.btn} onClick={() => setDetail(null)}>
                Close
              </button>
            </div>
            <div className={styles.detailGrid}>
              {[
                ["Order id", payment.order_id],
                ["Status", payment.status],
                ["Amount", formatMoney(payment.amount, payment.currency)],
                ["Method", payment.payment_method],
                ["Gateway", `${payment.gateway_name} (${payment.gateway_code})`],
                ["User", payment.user_email],
                ["App", `${payment.app_code} ${payment.app_version} build ${payment.build_number}`],
                ["Gateway order id", payment.gateway_order_id],
                ["Gateway payment id", payment.gateway_payment_id],
                ["Gateway txn id", payment.gateway_txn_id],
                ["Failure code", payment.failure_code],
                ["Failure reason", payment.failure_reason],
                ["IP", payment.ip_address],
                ["Location", [payment.city, payment.region].filter(Boolean).join(", ")],
                ["Device", payment.device_type],
                ["Created", shortTime(payment.created_at)],
                ["Updated", shortTime(payment.updated_at)],
              ].map(([label, value]) => (
                <div key={String(label)}>
                  <div className={styles.muted}>{label}</div>
                  <div>{value === null || value === undefined || value === "" ? "-" : String(value)}</div>
                </div>
              ))}
            </div>

            <h3 className={styles.subTitle} style={{ marginTop: 18 }}>
              Attempts
            </h3>
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Id</th>
                    <th>Status</th>
                    <th>Failure code</th>
                    <th>Failure reason</th>
                    <th>IP</th>
                    <th>Version</th>
                    <th>Created</th>
                  </tr>
                </thead>
                <tbody>
                  {detail.attempts.map((attempt) => (
                    <tr key={attempt.id}>
                      <td>#{attempt.id}</td>
                      <td>{attempt.status}</td>
                      <td>{attempt.failure_code ?? "-"}</td>
                      <td>{attempt.failure_reason ?? "-"}</td>
                      <td>{attempt.ip_address ?? "-"}</td>
                      <td>{attempt.app_version}</td>
                      <td>{shortTime(attempt.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <h3 className={styles.subTitle} style={{ marginTop: 18 }}>
              Status history
            </h3>
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Old</th>
                    <th>New</th>
                    <th>Changed by</th>
                    <th>Reason</th>
                    <th>Time</th>
                  </tr>
                </thead>
                <tbody>
                  {detail.history.map((row) => (
                    <tr key={row.id}>
                      <td>{row.old_status ?? "-"}</td>
                      <td>{row.new_status}</td>
                      <td>{row.changed_by}</td>
                      <td>{row.reason ?? "-"}</td>
                      <td>{shortTime(row.created_at)}</td>
                    </tr>
                  ))}
                  {!detail.history.length ? (
                    <tr>
                      <td colSpan={5} className={styles.muted}>
                        No history.
                      </td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>

            <h3 className={styles.subTitle} style={{ marginTop: 18 }}>
              Webhook events
            </h3>
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Event</th>
                    <th>Gateway payment</th>
                    <th>Txn</th>
                    <th>Signature</th>
                    <th>Route</th>
                    <th>Status</th>
                    <th>Error</th>
                    <th>Source IP</th>
                    <th>Time</th>
                  </tr>
                </thead>
                <tbody>
                  {detail.webhooks.map((row) => (
                    <tr key={row.id}>
                      <td>{row.event_type}</td>
                      <td>{row.gateway_payment_id}</td>
                      <td>{row.gateway_txn_id ?? "-"}</td>
                      <td>{row.signature_valid ? "valid" : "invalid"}</td>
                      <td>{row.route}</td>
                      <td>{row.status}</td>
                      <td>{row.error_code ?? "-"}</td>
                      <td>{row.source_ip ?? "-"}</td>
                      <td>{shortTime(row.created_at)}</td>
                    </tr>
                  ))}
                  {!detail.webhooks.length ? (
                    <tr>
                      <td colSpan={9} className={styles.muted}>
                        No webhook events.
                      </td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>

            <h3 className={styles.subTitle} style={{ marginTop: 18 }}>
              User activity
            </h3>
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Action</th>
                    <th>IP</th>
                    <th>Region</th>
                    <th>Device</th>
                    <th>Version</th>
                    <th>Build</th>
                    <th>Time</th>
                  </tr>
                </thead>
                <tbody>
                  {detail.activity.map((row) => (
                    <tr key={row.id}>
                      <td>{row.action}</td>
                      <td>{row.ip_address ?? "-"}</td>
                      <td>{row.region ?? "-"}</td>
                      <td>{row.device_type ?? "-"}</td>
                      <td>{row.app_version ?? "-"}</td>
                      <td>{row.build_number ?? "-"}</td>
                      <td>{shortTime(row.created_at)}</td>
                    </tr>
                  ))}
                  {!detail.activity.length ? (
                    <tr>
                      <td colSpan={7} className={styles.muted}>
                        No activity.
                      </td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
