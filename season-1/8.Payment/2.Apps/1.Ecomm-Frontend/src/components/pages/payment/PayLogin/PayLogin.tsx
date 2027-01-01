import { useEffect, useState, type FormEvent } from "react";
import {
  clearPendingCheckout,
  createOrder,
  payLogin,
  readPaySession,
  readPendingCheckout,
} from "@/services/payment";
import { errorText, type PayPageProps } from "../payShared";
import styles from "../pay.module.css";

const DEMO_ACCOUNTS = [
  { email: "user1@jaldi.test", label: "Customer 1 (user1@jaldi.test)", password: "Jaldi@123" },
  { email: "user2@jaldi.test", label: "Customer 2 (user2@jaldi.test)", password: "Jaldi@123" },
  { email: "admin@jaldi.test", label: "Admin (admin@jaldi.test)", password: "Jaldi@123" },
];

export function PayLogin({ onNavigate, redirectTo }: PayPageProps) {
  const [email, setEmail] = useState(DEMO_ACCOUNTS[0].email);
  const [password, setPassword] = useState(DEMO_ACCOUNTS[0].password);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function signIn(nextEmail: string, nextPassword: string) {
    setError("");
    setLoading(true);
    try {
      const session = await payLogin(nextEmail.trim(), nextPassword);
      await finishLogin(session.access_token);
    } catch (caught) {
      setError(errorText(caught));
      setLoading(false);
    }
  }

  /** Builds the backend order from the cart snapshot saved by the storefront checkout. */
  async function finishLogin(token: string) {
    const pending = readPendingCheckout();
    if (pending && pending.items.length > 0) {
      const order = await createOrder(
        token,
        pending.items.map((item, index) =>
          index === 0
            ? {
                ...item,
                delivery_charge: pending.delivery_charge,
                tax_amount: pending.tax_amount,
              }
            : item,
        ),
      );
      clearPendingCheckout();
      onNavigate(`/pay/checkout/${order.id}`);
      return;
    }
    onNavigate(redirectTo || "/pay/orders");
  }

  function pickAccount(value: string) {
    const picked = DEMO_ACCOUNTS.find((account) => account.email === value);
    if (!picked) return;
    setEmail(picked.email);
    setPassword(picked.password);
    void signIn(picked.email, picked.password);
  }

  useEffect(() => {
    const existing = readPaySession();
    if (!existing) return;
    if (readPendingCheckout()) {
      void finishLogin(existing.access_token);
      return;
    }
    onNavigate(redirectTo || "/pay/orders");
  }, [onNavigate, redirectTo]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    await signIn(email, password);
  }

  return (
    <div className={styles.page}>
      <div className={styles.centerBox}>
        <h1 className={styles.title}>Jaldi Payments</h1>
        <p className={styles.muted}>Sign in with your Jaldi account to pay orders.</p>
        {error ? <div className={styles.err}>{error}</div> : null}
        <form onSubmit={handleSubmit}>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="pay-demo-account">
              Demo account
            </label>
            <select
              id="pay-demo-account"
              className={styles.select}
              value={DEMO_ACCOUNTS.some((account) => account.email === email) ? email : ""}
              onChange={(event) => pickAccount(event.target.value)}
            >
              {DEMO_ACCOUNTS.map((account) => (
                <option key={account.email} value={account.email}>
                  {account.label}
                </option>
              ))}
              <option value="">Custom email</option>
            </select>
          </div>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="pay-email">
              Email
            </label>
            <input
              id="pay-email"
              className={styles.input}
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="username"
              required
            />
          </div>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="pay-password">
              Password
            </label>
            <input
              id="pay-password"
              className={styles.input}
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              required
            />
          </div>
          <div className={styles.row}>
            <button className={styles.btnPrimary} type="submit" disabled={loading}>
              {loading ? "Signing in..." : "Sign in"}
            </button>
            <button className={styles.btn} type="button" onClick={() => onNavigate("/")}>
              Back to store
            </button>
          </div>
        </form>
        <p className={styles.muted}>
          Seed logins: admin@jaldi.test (ADMIN), user1@jaldi.test, user2@jaldi.test.
          Password for all: Jaldi@123.
        </p>
      </div>
    </div>
  );
}
