import { useEffect, useState, type FormEvent } from "react";
import {
  createAdminGateway,
  listAdminGateways,
  updateAdminGateway,
} from "@/services/payment";
import type { AdminGateway } from "@/services/payment";
import { PayHeader } from "../PayHeader";
import { errorText, shortTime, usePaySession, type PayPageProps } from "../payShared";
import styles from "../pay.module.css";

function legacyEnabled(gateway: AdminGateway): boolean {
  return gateway.config?.legacy_enabled !== false;
}

function newGatewayForm() {
  const origin = typeof window !== "undefined" ? window.location.origin : "http://127.0.0.1:5173";
  return {
    code: "",
    name: "",
    priority: "10",
    api_base_url: "http://127.0.0.1:8001",
    callback_url: `${origin}/pay/return`,
    webhook_url: "http://127.0.0.1:7001/webhooks/",
    return_url: `${origin}/pay/orders`,
    merchant_id: "jaldi_merchant",
    api_key: "jaldi_api_key",
    secret_key: "jaldi_secret_key",
    webhook_secret: "jaldi_webhook_secret",
    allowed_ips: "127.0.0.1, ::1",
  };
}

export function AdminGateways({ onNavigate }: PayPageProps) {
  const session = usePaySession(onNavigate, true);
  const token = session?.access_token ?? "";
  const [gateways, setGateways] = useState<AdminGateway[]>([]);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState(newGatewayForm);
  const [priorities, setPriorities] = useState<Record<number, string>>({});

  async function load() {
    if (!token) return;
    setLoading(true);
    try {
      const response = await listAdminGateways(token, { limit: 100 });
      setGateways(response.data);
      const draft: Record<number, string> = {};
      for (const gateway of response.data) draft[gateway.id] = String(gateway.priority);
      setPriorities(draft);
      setError("");
    } catch (caught) {
      setError(errorText(caught));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    setLoading(true);
    listAdminGateways(token, { limit: 100 })
      .then((response) => {
        if (cancelled) return;
        setGateways(response.data);
        const draft: Record<number, string> = {};
        for (const gateway of response.data) draft[gateway.id] = String(gateway.priority);
        setPriorities(draft);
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
  }, [token]);

  async function patchGateway(id: number, patch: Parameters<typeof updateAdminGateway>[2], message: string) {
    if (!token) return;
    setError("");
    setInfo("");
    try {
      await updateAdminGateway(token, id, patch);
      setInfo(message);
      await load();
    } catch (caught) {
      setError(errorText(caught));
    }
  }

  async function handleCreate(event: FormEvent) {
    event.preventDefault();
    if (!token) return;
    setError("");
    setInfo("");
    try {
      const code = form.code.trim().toUpperCase();
      const webhookSuffix = form.webhook_url.endsWith("/") ? code : "";
      const created = await createAdminGateway(token, {
        code,
        name: form.name.trim(),
        priority: Number(form.priority) || 100,
        mode: "SANDBOX",
        is_active: false,
        api_base_url: form.api_base_url.trim(),
        callback_url: form.callback_url.trim(),
        webhook_url: form.webhook_url.trim() + webhookSuffix,
        return_url: form.return_url.trim(),
        merchant_id: form.merchant_id.trim(),
        api_key: form.api_key || undefined,
        secret_key: form.secret_key || undefined,
        webhook_secret: form.webhook_secret || undefined,
        allowed_ips: form.allowed_ips
          .split(",")
          .map((ip) => ip.trim())
          .filter(Boolean),
        config: { legacy_enabled: true },
      });
      setInfo(`Gateway ${created.code} created inactive. Secrets are stored encrypted.`);
      setForm(newGatewayForm());
      await load();
    } catch (caught) {
      setError(errorText(caught));
    }
  }

  function setField(key: keyof ReturnType<typeof newGatewayForm>, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  return (
    <div className={styles.page}>
      <div className={styles.wrap}>
        <PayHeader onNavigate={onNavigate} session={session} />
        {error ? <div className={styles.err}>{error}</div> : null}
        {info ? <div className={styles.ok}>{info}</div> : null}

        <div className={styles.card}>
          <h1 className={styles.title}>Payment gateways</h1>
          <p className={styles.muted}>
            Toggle active state, change priority, switch legacy webhook URL, or add a new gateway.
            Secrets are never shown again after save.
          </p>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Name</th>
                  <th>Mode</th>
                  <th>Priority</th>
                  <th>Active</th>
                  <th>Legacy URL</th>
                  <th>Secrets</th>
                  <th>Updated</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {gateways.map((gateway) => (
                  <tr key={gateway.id}>
                    <td>{gateway.code}</td>
                    <td>{gateway.name}</td>
                    <td>{gateway.mode}</td>
                    <td>
                      <input
                        className={`${styles.input} ${styles.inputSmall}`}
                        type="number"
                        value={priorities[gateway.id] ?? String(gateway.priority)}
                        onChange={(event) =>
                          setPriorities((current) => ({ ...current, [gateway.id]: event.target.value }))
                        }
                        onBlur={() => {
                          const value = Number(priorities[gateway.id]);
                          if (Number.isFinite(value) && value !== gateway.priority) {
                            patchGateway(gateway.id, { priority: value }, `Priority updated for ${gateway.code}`);
                          }
                        }}
                        aria-label={`Priority for ${gateway.code}`}
                      />
                    </td>
                    <td>
                      <input
                        type="checkbox"
                        checked={gateway.is_active}
                        onChange={() =>
                          patchGateway(
                            gateway.id,
                            { is_active: !gateway.is_active },
                            `${gateway.code} is now ${gateway.is_active ? "inactive" : "active"}`,
                          )
                        }
                        aria-label={`Toggle active for ${gateway.code}`}
                      />
                    </td>
                    <td>
                      <input
                        type="checkbox"
                        checked={legacyEnabled(gateway)}
                        onChange={() =>
                          patchGateway(
                            gateway.id,
                            {
                              config: {
                                ...gateway.config,
                                legacy_enabled: !legacyEnabled(gateway),
                              },
                            },
                            `Legacy URL for ${gateway.code} is now ${legacyEnabled(gateway) ? "disabled" : "enabled"}`,
                          )
                        }
                        aria-label={`Toggle legacy webhook for ${gateway.code}`}
                      />
                    </td>
                    <td>
                      {gateway.has_api_key ? "api " : ""}
                      {gateway.has_secret_key ? "secret " : ""}
                      {gateway.has_webhook_secret ? "webhook" : ""}
                      {!gateway.has_api_key && !gateway.has_secret_key && !gateway.has_webhook_secret
                        ? "-"
                        : ""}
                    </td>
                    <td className={styles.muted}>{shortTime(gateway.updated_at)}</td>
                    <td>
                      <button
                        className={styles.btn}
                        onClick={() =>
                          patchGateway(
                            gateway.id,
                            { is_active: !gateway.is_active },
                            `${gateway.code} is now ${gateway.is_active ? "inactive" : "active"}`,
                          )
                        }
                      >
                        {gateway.is_active ? "Disable" : "Enable"}
                      </button>
                    </td>
                  </tr>
                ))}
                {!gateways.length && !loading ? (
                  <tr>
                    <td colSpan={9} className={styles.muted}>
                      No gateways found.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
          <div className={styles.row} style={{ marginTop: 10 }}>
            <button className={styles.btn} onClick={() => load()} disabled={loading}>
              Refresh
            </button>
            <a className={styles.btn} href="http://127.0.0.1:8001/gateway/admin" target="_blank" rel="noreferrer">
              Open gateway control page
            </a>
          </div>
        </div>

        <div className={styles.card}>
          <h2 className={styles.subTitle}>Add gateway</h2>
          <form onSubmit={handleCreate}>
            <div className={styles.detailGrid}>
              <div className={styles.field}>
                <label className={styles.label}>Code</label>
                <input
                  className={styles.input}
                  value={form.code}
                  onChange={(event) => setField("code", event.target.value)}
                  placeholder="PHONEPE"
                  required
                />
              </div>
              <div className={styles.field}>
                <label className={styles.label}>Name</label>
                <input
                  className={styles.input}
                  value={form.name}
                  onChange={(event) => setField("name", event.target.value)}
                  placeholder="PhonePe"
                  required
                />
              </div>
              <div className={styles.field}>
                <label className={styles.label}>Priority</label>
                <input
                  className={styles.input}
                  type="number"
                  value={form.priority}
                  onChange={(event) => setField("priority", event.target.value)}
                />
              </div>
              <div className={styles.field}>
                <label className={styles.label}>Merchant id</label>
                <input
                  className={styles.input}
                  value={form.merchant_id}
                  onChange={(event) => setField("merchant_id", event.target.value)}
                  required
                />
              </div>
              <div className={styles.field}>
                <label className={styles.label}>API base URL</label>
                <input
                  className={styles.input}
                  value={form.api_base_url}
                  onChange={(event) => setField("api_base_url", event.target.value)}
                  required
                />
              </div>
              <div className={styles.field}>
                <label className={styles.label}>Callback URL</label>
                <input
                  className={styles.input}
                  value={form.callback_url}
                  onChange={(event) => setField("callback_url", event.target.value)}
                  required
                />
              </div>
              <div className={styles.field}>
                <label className={styles.label}>Webhook URL (code is added when ending with /)</label>
                <input
                  className={styles.input}
                  value={form.webhook_url}
                  onChange={(event) => setField("webhook_url", event.target.value)}
                  required
                />
              </div>
              <div className={styles.field}>
                <label className={styles.label}>Return URL</label>
                <input
                  className={styles.input}
                  value={form.return_url}
                  onChange={(event) => setField("return_url", event.target.value)}
                  required
                />
              </div>
              <div className={styles.field}>
                <label className={styles.label}>API key</label>
                <input
                  className={styles.input}
                  value={form.api_key}
                  onChange={(event) => setField("api_key", event.target.value)}
                />
              </div>
              <div className={styles.field}>
                <label className={styles.label}>Secret key</label>
                <input
                  className={styles.input}
                  value={form.secret_key}
                  onChange={(event) => setField("secret_key", event.target.value)}
                />
              </div>
              <div className={styles.field}>
                <label className={styles.label}>Webhook secret</label>
                <input
                  className={styles.input}
                  value={form.webhook_secret}
                  onChange={(event) => setField("webhook_secret", event.target.value)}
                />
              </div>
              <div className={styles.field}>
                <label className={styles.label}>Allowed IPs (comma separated)</label>
                <input
                  className={styles.input}
                  value={form.allowed_ips}
                  onChange={(event) => setField("allowed_ips", event.target.value)}
                />
              </div>
            </div>
            <button className={styles.btnPrimary} type="submit">
              Create gateway
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
