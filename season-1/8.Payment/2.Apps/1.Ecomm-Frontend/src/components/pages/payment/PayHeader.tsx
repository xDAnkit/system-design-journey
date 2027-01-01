import { payLogout } from "@/services/payment";
import type { PaySession } from "@/services/payment";
import styles from "./pay.module.css";

export function PayHeader({
  onNavigate,
  session,
}: {
  onNavigate: (href: string) => void;
  session: PaySession | null;
}) {
  async function handleLogout() {
    if (!session) return;
    try {
      await payLogout(session.access_token);
    } catch {
      // Session is cleared even when the logout call fails.
    }
    onNavigate("/pay/login");
  }

  return (
    <div className={styles.header}>
      <div className={styles.brand}>Jaldi Payments</div>
      <div className={styles.nav}>
        <button className={styles.btn} onClick={() => onNavigate("/pay/orders")}>
          Orders
        </button>
        {session?.user.role === "ADMIN" ? (
          <>
            <button className={styles.btn} onClick={() => onNavigate("/pay/admin/gateways")}>
              Gateways
            </button>
            <button className={styles.btn} onClick={() => onNavigate("/pay/admin/apps")}>
              Apps
            </button>
            <button className={styles.btn} onClick={() => onNavigate("/pay/admin/payments")}>
              Payments
            </button>
            <button className={styles.btn} onClick={() => onNavigate("/pay/admin/activity")}>
              Activity
            </button>
          </>
        ) : null}
        <button className={styles.btn} onClick={() => onNavigate("/")}>
          Store
        </button>
        {session ? (
          <>
            <span className={styles.muted}>
              {session.user.name} ({session.user.role})
            </span>
            <button className={styles.btn} onClick={handleLogout}>
              Logout
            </button>
          </>
        ) : null}
      </div>
    </div>
  );
}
