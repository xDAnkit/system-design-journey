import { useEffect, useState } from "react";
import { getPaymentStatus } from "@/services/payment";
import type { PayPaymentStatus } from "@/services/payment";
import { PayHeader } from "../PayHeader";
import {
  errorText,
  formatMoney,
  statusTone,
  usePaySession,
  type PayPageProps,
} from "../payShared";
import styles from "../pay.module.css";

export function PayProcessing({ onNavigate, params }: PayPageProps) {
  const session = usePaySession(onNavigate);
  const token = session?.access_token ?? "";
  const paymentId = Number(params?.paymentId);
  const [payment, setPayment] = useState<PayPaymentStatus | null>(null);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!token || !Number.isFinite(paymentId)) return;
    let stopped = false;
    let timer: ReturnType<typeof setInterval> | null = null;

    async function check() {
      try {
        const status = await getPaymentStatus(token, paymentId);
        if (stopped) return;
        setPayment(status);
        setError("");
        if (status.status === "SUCCESS") {
          stopped = true;
          if (timer) clearInterval(timer);
          onNavigate(`/pay/success/${paymentId}`);
          return;
        }
        if (["FAILED", "CANCELLED", "EXPIRED"].includes(status.status)) {
          stopped = true;
          if (timer) clearInterval(timer);
          onNavigate(`/pay/failed/${paymentId}`);
        }
      } catch (caught) {
        if (!stopped) setError(errorText(caught));
      }
    }

    check();
    timer = setInterval(check, 2000);
    return () => {
      stopped = true;
      if (timer) clearInterval(timer);
    };
  }, [token, paymentId, onNavigate, reloadKey]);

  return (
    <div className={styles.page}>
      <div className={styles.wrap}>
        <PayHeader onNavigate={onNavigate} session={session} />
        <div className={styles.card}>
          <h1 className={styles.title}>Payment processing</h1>
          {error ? <div className={styles.err}>{error}</div> : null}
          <div className={styles.infoBox}>
            We are confirming your payment with the bank. Do not pay again. This page checks the
            status automatically every 2 seconds. You can close the app and check the order later.
          </div>
          {payment ? (
            <div className={styles.detailGrid}>
              <div>
                <div className={styles.muted}>Payment id</div>
                <div>#{payment.payment_id}</div>
              </div>
              <div>
                <div className={styles.muted}>Order id</div>
                <div>#{payment.order_id}</div>
              </div>
              <div>
                <div className={styles.muted}>Status</div>
                <div>
                  <span className={statusTone(payment.status)}>{payment.status}</span>
                </div>
              </div>
              <div>
                <div className={styles.muted}>Amount</div>
                <div>{formatMoney(payment.amount, payment.currency)}</div>
              </div>
              <div>
                <div className={styles.muted}>Method</div>
                <div>{payment.payment_method}</div>
              </div>
              <div>
                <div className={styles.muted}>Gateway</div>
                <div>{payment.gateway_name ?? payment.gateway_code ?? "-"}</div>
              </div>
            </div>
          ) : (
            <p className={styles.muted}>Loading payment status...</p>
          )}
          <div className={styles.row} style={{ marginTop: 14 }}>
            <button className={styles.btn} onClick={() => setReloadKey((value) => value + 1)}>
              Check now
            </button>
            {payment ? (
              <button className={styles.btn} onClick={() => onNavigate(`/pay/orders/${payment.order_id}`)}>
                View order
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
