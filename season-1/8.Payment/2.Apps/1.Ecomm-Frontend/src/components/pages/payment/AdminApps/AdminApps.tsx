import { useEffect, useState, type FormEvent } from "react";
import {
  createAdminApp,
  listAdminApps,
  updateAdminApp,
} from "@/services/payment";
import type { AdminApp } from "@/services/payment";
import { PayHeader } from "../PayHeader";
import { errorText, shortTime, usePaySession, type PayPageProps } from "../payShared";
import styles from "../pay.module.css";

export function AdminApps({ onNavigate }: PayPageProps) {
  const session = usePaySession(onNavigate, true);
  const token = session?.access_token ?? "";
  const [apps, setApps] = useState<AdminApp[]>([]);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [platform, setPlatform] = useState("ANDROID");
  const [minVersion, setMinVersion] = useState("1.0.0");
  const [latestVersion, setLatestVersion] = useState("1.0.0");
  const [drafts, setDrafts] = useState<Record<number, { min: string; latest: string }>>({});

  async function load() {
    if (!token) return;
    setLoading(true);
    try {
      const response = await listAdminApps(token, { limit: 100 });
      setApps(response.data);
      const next: Record<number, { min: string; latest: string }> = {};
      for (const app of response.data) {
        next[app.id] = { min: app.min_supported_version, latest: app.latest_version };
      }
      setDrafts(next);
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
    listAdminApps(token, { limit: 100 })
      .then((response) => {
        if (cancelled) return;
        setApps(response.data);
        const next: Record<number, { min: string; latest: string }> = {};
        for (const app of response.data) {
          next[app.id] = { min: app.min_supported_version, latest: app.latest_version };
        }
        setDrafts(next);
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

  async function patchApp(
    id: number,
    patch: Parameters<typeof updateAdminApp>[2],
    message: string,
  ) {
    if (!token) return;
    setError("");
    setInfo("");
    try {
      await updateAdminApp(token, id, patch);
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
      const created = await createAdminApp(token, {
        code: code.trim().toUpperCase(),
        name: name.trim(),
        platform,
        min_supported_version: minVersion.trim(),
        latest_version: latestVersion.trim(),
      });
      setInfo(`App ${created.code} created.`);
      setCode("");
      setName("");
      await load();
    } catch (caught) {
      setError(errorText(caught));
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.wrap}>
        <PayHeader onNavigate={onNavigate} session={session} />
        {error ? <div className={styles.err}>{error}</div> : null}
        {info ? <div className={styles.ok}>{info}</div> : null}

        <div className={styles.card}>
          <h1 className={styles.title}>Apps and versions</h1>
          <p className={styles.muted}>
            Backend blocks requests with app version below minimum supported version and returns
            APP_UPDATE_REQUIRED.
          </p>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Name</th>
                  <th>Platform</th>
                  <th>Active</th>
                  <th>Min supported</th>
                  <th>Latest</th>
                  <th>Updated</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {apps.map((app) => (
                  <tr key={app.id}>
                    <td>{app.code}</td>
                    <td>{app.name}</td>
                    <td>{app.platform}</td>
                    <td>
                      <input
                        type="checkbox"
                        checked={app.is_active}
                        onChange={() =>
                          patchApp(
                            app.id,
                            { is_active: !app.is_active },
                            `${app.code} is now ${app.is_active ? "inactive" : "active"}`,
                          )
                        }
                        aria-label={`Toggle active for ${app.code}`}
                      />
                    </td>
                    <td>
                      <input
                        className={`${styles.input} ${styles.inputSmall}`}
                        value={drafts[app.id]?.min ?? app.min_supported_version}
                        onChange={(event) =>
                          setDrafts((current) => ({
                            ...current,
                            [app.id]: {
                              min: event.target.value,
                              latest: current[app.id]?.latest ?? app.latest_version,
                            },
                          }))
                        }
                        aria-label={`Minimum version for ${app.code}`}
                      />
                    </td>
                    <td>
                      <input
                        className={`${styles.input} ${styles.inputSmall}`}
                        value={drafts[app.id]?.latest ?? app.latest_version}
                        onChange={(event) =>
                          setDrafts((current) => ({
                            ...current,
                            [app.id]: {
                              min: current[app.id]?.min ?? app.min_supported_version,
                              latest: event.target.value,
                            },
                          }))
                        }
                        aria-label={`Latest version for ${app.code}`}
                      />
                    </td>
                    <td className={styles.muted}>{shortTime(app.updated_at)}</td>
                    <td>
                      <button
                        className={styles.btn}
                        onClick={() =>
                          patchApp(
                            app.id,
                            {
                              min_supported_version:
                                drafts[app.id]?.min ?? app.min_supported_version,
                              latest_version: drafts[app.id]?.latest ?? app.latest_version,
                            },
                            `Versions updated for ${app.code}`,
                          )
                        }
                      >
                        Save versions
                      </button>
                    </td>
                  </tr>
                ))}
                {!apps.length && !loading ? (
                  <tr>
                    <td colSpan={8} className={styles.muted}>
                      No apps found.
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
          </div>
        </div>

        <div className={styles.card}>
          <h2 className={styles.subTitle}>Add app</h2>
          <form onSubmit={handleCreate}>
            <div className={styles.detailGrid}>
              <div className={styles.field}>
                <label className={styles.label}>Code</label>
                <input
                  className={styles.input}
                  value={code}
                  onChange={(event) => setCode(event.target.value)}
                  placeholder="POS"
                  required
                />
              </div>
              <div className={styles.field}>
                <label className={styles.label}>Name</label>
                <input
                  className={styles.input}
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Jaldi POS"
                  required
                />
              </div>
              <div className={styles.field}>
                <label className={styles.label}>Platform</label>
                <select
                  className={styles.select}
                  value={platform}
                  onChange={(event) => setPlatform(event.target.value)}
                >
                  <option value="ANDROID">ANDROID</option>
                  <option value="IOS">IOS</option>
                  <option value="WEB">WEB</option>
                  <option value="POS">POS</option>
                </select>
              </div>
              <div className={styles.field}>
                <label className={styles.label}>Min supported version</label>
                <input
                  className={styles.input}
                  value={minVersion}
                  onChange={(event) => setMinVersion(event.target.value)}
                  required
                />
              </div>
              <div className={styles.field}>
                <label className={styles.label}>Latest version</label>
                <input
                  className={styles.input}
                  value={latestVersion}
                  onChange={(event) => setLatestVersion(event.target.value)}
                  required
                />
              </div>
            </div>
            <button className={styles.btnPrimary} type="submit">
              Create app
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
