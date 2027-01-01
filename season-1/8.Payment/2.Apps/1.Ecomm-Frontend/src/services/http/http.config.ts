export const httpConfig = {
  baseUrl: import.meta.env.VITE_API_URL ?? '',
  paymentBaseUrl: import.meta.env.VITE_PAYMENT_API_URL ?? 'http://127.0.0.1:7001',
  timeoutMs: 10_000,
}
