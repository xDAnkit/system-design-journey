import { useEffect, useState, type FormEvent } from "react";
import { listActivityLogs, listAuditLogs } from "@/services/payment";
import type { ActivityLogRow, AuditLogRow } from "@/services/payment";
import { PayHeader } from "../PayHeader";
import { errorText, shortTime, usePaySession, type PayPageProps } from "../payShared";
import styles from "../pay.module.css";

function compactJson(value: unknown): string {
  if (value === null || value === undefined) return "-";
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
}

export function AdminActivity({ onNavigate }: PayPageProps) {
  const session = usePaySession(onNavigate, true);
  const token = session?.access_token ?? "";
  const [tab, setTab] = useState<"activity" | "audit">("activity");
  const [action, setAction] = useState("");
  const [activity, setActivity] = useState<ActivityLogRow[]>([]);
  const [audit, setAudit] = useState<AuditLogRow[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    setLoading(true);
    setError("");
    const actionFilter = action.trim().toUpperCase() || undefined;
    if (tab === "activity") {
      listActivityLogs(token, { action: actionFilter, page: 1, limit: 50 })
        .then((response) => {
          if (!cancelled) setActivity(response.data);
        })
        .catch((caught) => {
          if (!cancelled) setError(errorText(caught));
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    } else {
      listAuditLogs(token, { action: actionFilter, page: 1, limit: 50 })
        .then((response) => {
          if (!cancelled) setAudit(response.data);
        })
        .catch((caught) => {
          if (!cancelled) setError(errorText(caught));
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    }
    return () => {
      cancelled = true;
    };
  }, [token, tab, action, reloadKey]);

  function handleFilter(event: FormEvent) {
    event.preventDefault();
    setReloadKey((value) => value + 1);
  }

  return (
    <div className={styles.page}>
      <div className={styles.wrap}>
        <PayHeader onNavigate={onNavigate} session={session} />
        {error ? <div className={styles.err}>{error}</div> : null}
        <div className={styles.card}>
          <h1 className={styles.title}>Activity and audit</h1>
          <div className={styles.row}>
            <button
              className={tab === "activity" ? styles.btnPrimary : styles.btn}
              onClick={() => setTab("activity")}
            >
              User activity
            </button>
            <button
              className={tab === "audit" ? styles.btnPrimary : styles.btn}
              onClick={() => setTab("audit")}
            >
              Audit logs
            </button>
            <form className={styles.row} onSubmit={handleFilter}>
              <input
                className={styles.input}
                value={action}
                onChange={(event) => setAction(event.target.value)}
                placeholder="Action filter e.g. LOGIN"
              />
              <button className={styles.btn} type="submit" disabled={loading}>
                Filter
              </button>
            </form>
          </div>

          {tab === "activity" ? (
            <div className={styles.tableWrap} style={{ marginTop: 12 }}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Time</th>
                    <th>User</th>
                    <th>Action</th>
                    <th>Payment</th>
                    <th>App</th>
                    <th>IP</th>
                    <th>Location</th>
                    <th>Device</th>
                    <th>Metadata</th>
                  </tr>
                </thead>
                <tbody>
                  {activity.map((row) => (
                    <tr key={row.id}>
                      <td>{shortTime(row.created_at)}</td>
                      <td>{row.email}</td>
                      <td>{row.action}</td>
                      <td>{row.payment_id ? `#${row.payment_id}` : "-"}</td>
                      <td>
                        {row.app_code ?? "-"} {row.app_version ?? ""}
                      </td>
                      <td>{row.ip_address ?? "-"}</td>
                      <td>{[row.city, row.region].filter(Boolean).join(", ") || "-"}</td>
                      <td>{[row.device_type, row.browser, row.os].filter(Boolean).join(" / ") || "-"}</td>
                      <td>
                        <pre className={styles.pre}>{compactJson(row.metadata)}</pre>
                      </td>
                    </tr>
                  ))}
                  {!activity.length && !loading ? (
                    <tr>
                      <td colSpan={9} className={styles.muted}>
                        No activity rows.
                      </td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>
          ) : (
            <div className={styles.tableWrap} style={{ marginTop: 12 }}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Time</th>
                    <th>Actor</th>
                    <th>Action</th>
                    <th>Entity</th>
                    <th>Entity id</th>
                    <th>Source IP</th>
                    <th>Old value</th>
                    <th>New value</th>
                  </tr>
                </thead>
                <tbody>
                  {audit.map((row) => (
                    <tr key={row.id}>
                      <td>{shortTime(row.created_at)}</td>
                      <td>{row.actor}</td>
                      <td>{row.action}</td>
                      <td>{row.entity}</td>
                      <td>{row.entity_id ?? "-"}</td>
                      <td>{row.source_ip ?? "-"}</td>
                      <td>
                        <pre className={styles.pre}>{compactJson(row.old_value)}</pre>
                      </td>
                      <td>
                        <pre className={styles.pre}>{compactJson(row.new_value)}</pre>
                      </td>
                    </tr>
                  ))}
                  {!audit.length && !loading ? (
                    <tr>
                      <td colSpan={8} className={styles.muted}>
                        No audit rows.
                      </td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
