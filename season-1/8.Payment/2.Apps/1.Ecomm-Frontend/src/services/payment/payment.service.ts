import { payRequest, payRequestText } from "../http/http.service";
import { readStorage, removeStorage, writeStorage } from "../storage/storage.service";
import type {
  ActivityLogRow,
  AdminApp,
  AdminGateway,
  AdminGatewayInput,
  AdminPaymentDetailData,
  AdminPaymentRow,
  ApiEnvelope,
  AuditLogRow,
  PayCreatePaymentInput,
  PayGateway,
  PayOrder,
  PayOrderHistory,
  PayOrderItemInput,
  PayOrderListItem,
  PayPaymentStatus,
  PayReturnInput,
  PaySession,
  PendingCheckout,
} from "./payment.types";

const SESSION_KEY = "jaldi_pay_session";
const PENDING_CHECKOUT_KEY = "jaldi_pay_pending_checkout";

export function readPaySession(): PaySession | null {
  const raw = readStorage(SESSION_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as PaySession;
  } catch {
    return null;
  }
}

export function savePaySession(session: PaySession): void {
  writeStorage(SESSION_KEY, JSON.stringify(session));
}

export function clearPaySession(): void {
  removeStorage(SESSION_KEY);
}

/** Cart snapshot saved by the storefront checkout page before jumping to pay login. */
export function savePendingCheckout(draft: PendingCheckout): void {
  writeStorage(PENDING_CHECKOUT_KEY, JSON.stringify(draft));
}

export function readPendingCheckout(): PendingCheckout | null {
  const raw = readStorage(PENDING_CHECKOUT_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as PendingCheckout;
  } catch {
    return null;
  }
}

export function clearPendingCheckout(): void {
  removeStorage(PENDING_CHECKOUT_KEY);
}

export function queryString(params: Record<string, string | number | undefined>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") search.set(key, String(value));
  }
  const text = search.toString();
  return text ? `?${text}` : "";
}

// Auth

export async function payLogin(email: string, password: string): Promise<PaySession> {
  const response = await payRequest<PaySession>("/auth/login", {
    method: "POST",
    body: { email, password },
  });
  savePaySession(response.data);
  return response.data;
}

export async function payLogout(token: string): Promise<void> {
  try {
    await payRequest("/auth/logout", { method: "POST", token });
  } finally {
    clearPaySession();
  }
}

// Orders

export async function listOrders(
  token: string,
  params: Record<string, string | number | undefined> = {},
): Promise<ApiEnvelope<PayOrderListItem[]>> {
  return payRequest<PayOrderListItem[]>(`/orders${queryString(params)}`, { token });
}

export async function createOrder(token: string, items: PayOrderItemInput[]): Promise<PayOrder> {
  const response = await payRequest<PayOrder>("/orders", {
    method: "POST",
    token,
    body: { items },
  });
  return response.data;
}

export async function getOrder(token: string, orderId: number): Promise<PayOrder> {
  const response = await payRequest<PayOrder>(`/orders/${orderId}`, { token });
  return response.data;
}

export async function getOrderHistory(token: string, orderId: number): Promise<PayOrderHistory> {
  const response = await payRequest<PayOrderHistory>(`/orders/${orderId}/history`, { token });
  return response.data;
}

export async function getOrderReceipt(
  token: string,
  orderId: number,
): Promise<{ text: string; filename: string | null }> {
  return payRequestText(`/orders/${orderId}/receipt`, token);
}

// Payments

export async function listActiveGateways(token: string): Promise<PayGateway[]> {
  const response = await payRequest<PayGateway[]>("/payment-gateways/active", { token });
  return response.data;
}

export async function createPayment(
  token: string,
  input: PayCreatePaymentInput,
  idempotencyKey: string,
): Promise<PayPaymentStatus> {
  const response = await payRequest<PayPaymentStatus>("/payments/create", {
    method: "POST",
    token,
    body: input,
    headers: { "idempotency-key": idempotencyKey },
  });
  return response.data;
}

export async function getPaymentStatus(
  token: string,
  paymentId: number,
): Promise<PayPaymentStatus> {
  const response = await payRequest<PayPaymentStatus>(`/payments/${paymentId}/status`, { token });
  return response.data;
}

export async function retryPayment(
  token: string,
  paymentId: number,
  idempotencyKey: string,
): Promise<PayPaymentStatus> {
  const response = await payRequest<PayPaymentStatus>(`/payments/${paymentId}/retry`, {
    method: "POST",
    token,
    headers: { "idempotency-key": idempotencyKey },
  });
  return response.data;
}

export async function verifyPaymentReturn(input: PayReturnInput): Promise<PayPaymentStatus> {
  const response = await payRequest<PayPaymentStatus>("/payments/verify-return", {
    method: "POST",
    body: input,
  });
  return response.data;
}

// Admin

export async function listAdminGateways(
  token: string,
  params: Record<string, string | number | undefined> = {},
): Promise<ApiEnvelope<AdminGateway[]>> {
  return payRequest<AdminGateway[]>(`/admin/payment-gateways${queryString(params)}`, { token });
}

export async function createAdminGateway(
  token: string,
  input: AdminGatewayInput,
): Promise<AdminGateway> {
  const response = await payRequest<AdminGateway>("/admin/payment-gateways", {
    method: "POST",
    token,
    body: input,
  });
  return response.data;
}

export async function updateAdminGateway(
  token: string,
  id: number,
  patch: Partial<AdminGatewayInput>,
): Promise<AdminGateway> {
  const response = await payRequest<AdminGateway>(`/admin/payment-gateways/${id}`, {
    method: "PATCH",
    token,
    body: patch,
  });
  return response.data;
}

export async function listAdminApps(
  token: string,
  params: Record<string, string | number | undefined> = {},
): Promise<ApiEnvelope<AdminApp[]>> {
  return payRequest<AdminApp[]>(`/admin/apps${queryString(params)}`, { token });
}

export async function createAdminApp(
  token: string,
  input: {
    code: string;
    name: string;
    platform: string;
    min_supported_version: string;
    latest_version: string;
  },
): Promise<AdminApp> {
  const response = await payRequest<AdminApp>("/admin/apps", {
    method: "POST",
    token,
    body: input,
  });
  return response.data;
}

export async function updateAdminApp(
  token: string,
  id: number,
  patch: {
    name?: string;
    is_active?: boolean;
    min_supported_version?: string;
    latest_version?: string;
  },
): Promise<AdminApp> {
  const response = await payRequest<AdminApp>(`/admin/apps/${id}`, {
    method: "PATCH",
    token,
    body: patch,
  });
  return response.data;
}

export async function listAdminPayments(
  token: string,
  params: Record<string, string | number | undefined> = {},
): Promise<ApiEnvelope<AdminPaymentRow[]>> {
  return payRequest<AdminPaymentRow[]>(`/admin/payments${queryString(params)}`, { token });
}

export async function getAdminPaymentDetail(
  token: string,
  paymentId: number,
): Promise<AdminPaymentDetailData> {
  const response = await payRequest<AdminPaymentDetailData>(`/admin/payments/${paymentId}`, {
    token,
  });
  return response.data;
}

export async function listActivityLogs(
  token: string,
  params: Record<string, string | number | undefined> = {},
): Promise<ApiEnvelope<ActivityLogRow[]>> {
  return payRequest<ActivityLogRow[]>(`/admin/activity-logs${queryString(params)}`, { token });
}

export async function listAuditLogs(
  token: string,
  params: Record<string, string | number | undefined> = {},
): Promise<ApiEnvelope<AuditLogRow[]>> {
  return payRequest<AuditLogRow[]>(`/admin/audit-logs${queryString(params)}`, { token });
}
