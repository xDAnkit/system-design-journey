import { AppError } from "../common/errors.js";
import { decryptSecret } from "../common/utils/crypto.js";
import type { GatewayRow } from "../modules/payment-gateways/payment-gateways.repository.js";

type GatewayResponse = any;

async function gatewayRequest(
  baseUrl: string,
  path: string,
  init?: { method?: string; body?: unknown },
): Promise<GatewayResponse> {
  let response: Response;
  try {
    response = await fetch(baseUrl + path, {
      method: init?.method ?? "GET",
      headers: { "content-type": "application/json" },
      body: init?.body === undefined ? undefined : JSON.stringify(init.body),
      signal: AbortSignal.timeout(8000),
    });
  } catch {
    throw new AppError(502, "GATEWAY_UNAVAILABLE", "Gateway is not reachable");
  }
  const text = await response.text();
  let parsed: any = null;
  try {
    parsed = text ? JSON.parse(text) : null;
  } catch {
    parsed = null;
  }
  if (!response.ok) {
    throw new AppError(
      502,
      "GATEWAY_ERROR",
      parsed?.error?.message ?? `Gateway returned ${response.status}`,
      parsed?.error?.code,
    );
  }
  return parsed;
}

export function gatewayCreateOrder(
  gateway: GatewayRow,
  payload: Record<string, unknown>,
) {
  return gatewayRequest(gateway.api_base_url, "/gateway/orders", {
    method: "POST",
    body: {
      ...payload,
      merchantId: gateway.merchant_id,
      apiKey: gateway.api_key_encrypted
        ? decryptSecret(gateway.api_key_encrypted)
        : "",
    },
  });
}

export function gatewayPaymentStatus(gateway: GatewayRow, gatewayPaymentId: string) {
  return gatewayRequest(
    gateway.api_base_url,
    `/gateway/payments/${encodeURIComponent(gatewayPaymentId)}/status`,
  );
}

export function gatewayOrderStatus(gateway: GatewayRow, gatewayOrderId: string) {
  return gatewayRequest(
    gateway.api_base_url,
    `/gateway/orders/${encodeURIComponent(gatewayOrderId)}/status`,
  );
}

export function gatewayCreateRefund(
  gateway: GatewayRow,
  payload: Record<string, unknown>,
) {
  return gatewayRequest(gateway.api_base_url, "/gateway/refunds", {
    method: "POST",
    body: payload,
  });
}
