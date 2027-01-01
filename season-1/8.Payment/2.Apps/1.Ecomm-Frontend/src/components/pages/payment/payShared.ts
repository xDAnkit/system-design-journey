import { useEffect, useState } from "react";
import { PayApiError } from "@/services/http";
import { readPaySession } from "@/services/payment";
import type { PaySession } from "@/services/payment";
import styles from "./pay.module.css";

export type PayPageProps = {
  onNavigate: (href: string) => void;
  search?: string;
  params?: Record<string, string | undefined>;
  redirectTo?: string | null;
};

/** Pages read the payment session from storage and bounce to login when missing. */
export function usePaySession(
  onNavigate: (href: string) => void,
  adminOnly = false,
): PaySession | null {
  const [session] = useState<PaySession | null>(() => readPaySession());

  useEffect(() => {
    if (!session) {
      onNavigate("/pay/login");
      return;
    }
    if (adminOnly && session.user.role !== "ADMIN") {
      onNavigate("/pay/orders");
    }
  }, [session, adminOnly, onNavigate]);

  return session;
}

export function formatMoney(value: number | string | null | undefined, currency = "INR"): string {
  const amount = Number(value ?? 0);
  if (!Number.isFinite(amount)) return `${currency} 0.00`;
  return `${currency} ${amount.toFixed(2)}`;
}

export function errorText(error: unknown): string {
  if (error instanceof PayApiError) return `${error.code}: ${error.message}`;
  if (error instanceof Error) return error.message;
  return "Something went wrong";
}

export function newIdempotencyKey(prefix: string): string {
  const random = globalThis.crypto?.randomUUID?.() ?? `${Date.now()}`;
  return `${prefix}-${random}`;
}

export function shortTime(value: string | null | undefined): string {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString();
}

export function statusTone(status: string): string {
  if (status === "SUCCESS" || status === "PAID" || status === "SENT" || status === "PROCESSED") {
    return styles.statusOk;
  }
  if (status === "FAILED" || status === "CANCELLED" || status === "EXPIRED" || status === "REJECTED") {
    return styles.statusBad;
  }
  return styles.statusWait;
}
