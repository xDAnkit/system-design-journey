import { useEffect, useState } from "react";
import {
  getPaymentStatus,
  readPaySession,
  retryPayment,
  verifyPaymentReturn,
} from "@/services/payment";
import type { PayPaymentStatus, PaySession } from "@/services/payment";
import { PayHeader } from "../PayHeader";
import {
  errorText,
  formatMoney,
  newIdempotencyKey,
  statusTone,
  type PayPageProps,
} from "../payShared";
import styles from "../pay.module.css";

function currentPath(): string {
  return typeof window !== "undefined" ? window.location.pathname : "";
}

export function PayResult({ onNavigate, search, params }: PayPageProps) {
  const pathname = currentPath();
  const isReturn = pathname.startsWith("/pay/return");
  const routeMode: "success" | "failed" = pathname.startsWith("/pay/failed") ? "failed" : "success";
  const [session] = useState<PaySession | null>(() => readPaySession());
  const token = session?.access_token ?? "";
  const paymentId = Number(params?.paymentId);

  const [payment, setPayment] = useState<PayPaymentStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retrying, setRetrying] = useState(false);

  useEffect(() => {
    if (!isReturn && !session) {
      onNavigate("/pay/login");
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError("");

    async function load() {
      if (isReturn) {
        const query = new URLSearchParams(search || (typeof window !== "undefined" ? window.location.search : ""));
        const orderId = Number(query.get("orderId"));
        const gatewayOrderId = query.get("gatewayOrderId") ?? "";
        const gatewayPaymentId = query.get("gatewayPaymentId") ?? "";
        const amount = query.get("amount") ?? "";
        const status = query.get("status") ?? "";
        const checksum = query.get("checksum") ?? "";
        if (!orderId || !gatewayOrderId || !gatewayPaymentId || !amount || !status || !checksum) {
          if (!cancelled) {
            setError("Return parameters are missing. Open your orders to check the payment.");
            setLoading(false);
          }
          return;
        }
        try {
          const verified = await verifyPaymentReturn({
            orderId,
            gatewayOrderId,
            gatewayPaymentId,
            amount,
            status,
            checksum,
          });
          if (cancelled) return;
          if (verified.status === "SUCCESS") {
            onNavigate(`/pay/success/${verified.payment_id}`);
          } else if (["FAILED", "CANCELLED", "EXPIRED"].includes(verified.status)) {
            onNavigate(`/pay/failed/${verified.payment_id}`);
          } else {
            onNavigate(`/pay/processing/${verified.payment_id}`);
          }
        } catch (caught) {
          if (!cancelled) {
            setError(errorText(caught));
            setLoading(false);
          }
        }
        return;
      }

      if (!Number.isFinite(paymentId)) {
        if (!cancelled) {
          setError("Payment id is missing.");
          setLoading(false);
        }
        return;
      }
      try {
        const status = await getPaymentStatus(token, paymentId);
        if (cancelled) return;
        if (status.status === "SUCCESS") {
          if (routeMode === "success") {
            setPayment(status);
            setLoading(false);
          } else {
            onNavigate(`/pay/success/${paymentId}`);
          }
          return;
        }
        if (["FAILED", "CANCELLED", "EXPIRED"].includes(status.status)) {
          if (routeMode === "failed") {
            setPayment(status);
            setLoading(false);
          } else {
            onNavigate(`/pay/failed/${paymentId}`);
          }
          return;
        }
        onNavigate(`/pay/processing/${paymentId}`);
      } catch (caught) {
        if (!cancelled) {
          setError(errorText(caught));
          setLoading(false);
        }
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [isReturn, routeMode, paymentId, search, token, session, onNavigate]);

  async function handleRetry() {
    if (!token || !payment) return;
    setError("");
    setRetrying(true);
    try {
      const next = await retryPayment(token, payment.payment_id, newIdempotencyKey(`retry-${payment.payment_id}`));
      if (next.checkout_url) {
        window.location.href = next.checkout_url;
        return;
      }
      onNavigate(`/pay/processing/${next.payment_id}`);
    } catch (caught) {
      setError(errorText(caught));
      setRetrying(false);
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.wrap}>
        <PayHeader onNavigate={onNavigate} session={session} />
        <div className={styles.card}>
          {loading ? (
            <>
              <h1 className={styles.title}>{isReturn ? "Verifying payment result" : "Checking payment"}</h1>
              <p className={styles.muted}>Please wait...</p>
            </>
          ) : null}

          {!loading && error ? (
            <>
              <h1 className={styles.title}>Payment status not confirmed</h1>
              <div className={styles.err}>{error}</div>
              <div className={styles.row}>
                <button className={styles.btnPrimary} onClick={() => onNavigate("/pay/orders")}>
                  Back to orders
                </button>
                <button className={styles.btn} onClick={() => onNavigate("/pay/login")}>
                  Login
                </button>
              </div>
            </>
          ) : null}

          {!loading && !error && payment && routeMode === "success" ? (
            <>
              <h1 className={styles.title}>Payment successful</h1>
              <div className={styles.ok}>Your order is paid and confirmed.</div>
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
                  <div className={styles.muted}>Amount</div>
                  <div>{formatMoney(payment.amount, payment.currency)}</div>
                </div>
                <div>
                  <div className={styles.muted}>Status</div>
                  <div>
                    <span className={statusTone(payment.status)}>{payment.status}</span>
                  </div>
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
              <div className={styles.row} style={{ marginTop: 14 }}>
                <button className={styles.btnPrimary} onClick={() => onNavigate(`/pay/orders/${payment.order_id}`)}>
                  View order and receipt
                </button>
                <button className={styles.btn} onClick={() => onNavigate("/pay/orders")}>
                  Back to orders
                </button>
                <button className={styles.btn} onClick={() => onNavigate("/")}>
                  Continue shopping
                </button>
              </div>
            </>
          ) : null}

          {!loading && !error && payment && routeMode === "failed" ? (
            <>
              <h1 className={styles.title}>Payment failed</h1>
              <div className={styles.err}>
                {payment.failure_code ? `${payment.failure_code}: ` : ""}
                {payment.failure_reason ?? "The payment did not complete. Your order is still unpaid."}
              </div>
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
                  <div className={styles.muted}>Amount</div>
                  <div>{formatMoney(payment.amount, payment.currency)}</div>
                </div>
                <div>
                  <div className={styles.muted}>Status</div>
                  <div>
                    <span className={statusTone(payment.status)}>{payment.status}</span>
                  </div>
                </div>
              </div>
              <div className={styles.row} style={{ marginTop: 14 }}>
                <button className={styles.btnPrimary} onClick={handleRetry} disabled={retrying || !token}>
                  {retrying ? "Starting retry..." : "Retry payment"}
                </button>
                <button className={styles.btn} onClick={() => onNavigate(`/pay/orders/${payment.order_id}`)}>
                  View order
                </button>
                <button className={styles.btn} onClick={() => onNavigate("/pay/orders")}>
                  Back to orders
                </button>
              </div>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}
