import crypto from "node:crypto";

export function hmacHex(secret: string, data: string): string {
  return crypto.createHmac("sha256", secret).update(data).digest("hex");
}

export function safeEqualHex(a: string, b: string): boolean {
  if (!a || !b) return false;
  if (!/^[0-9a-f]+$/i.test(a) || !/^[0-9a-f]+$/i.test(b)) return false;
  const left = Buffer.from(a, "hex");
  const right = Buffer.from(b, "hex");
  if (left.length !== right.length) return false;
  return crypto.timingSafeEqual(left, right);
}

/** Checksum for gateway redirect return data. */
export function returnChecksum(
  secret: string,
  data: {
    gatewayPaymentId: string;
    gatewayOrderId: string;
    orderId: number | string;
    amount: string | number;
    status: string;
  },
): string {
  const raw = [
    data.gatewayPaymentId,
    data.gatewayOrderId,
    data.orderId,
    Number(data.amount).toFixed(2),
    data.status,
  ].join("|");
  return hmacHex(secret, raw);
}
