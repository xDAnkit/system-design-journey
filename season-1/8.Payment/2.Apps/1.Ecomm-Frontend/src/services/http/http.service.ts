import { httpConfig } from './http.config'
import { getOrCreateDeviceId } from '../device/device.service'
import type { ApiEnvelope } from '../payment/payment.types'

export class HttpError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'HttpError'
    this.status = status
  }
}

/** Error shape returned by the payment backend. */
export class PayApiError extends Error {
  status: number
  code: string

  constructor(status: number, code: string, message: string) {
    super(message)
    this.name = 'PayApiError'
    this.status = status
    this.code = code
  }
}

/**
 * TODO: add auth header, retry and refresh.
 * Every request in the app goes through this function.
 */
export async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(httpConfig.baseUrl + path, init)
  if (!response.ok) {
    throw new HttpError(response.status, 'Request failed: ' + response.status)
  }
  return (await response.json()) as T
}

export type PayRequestOptions = {
  method?: 'GET' | 'POST' | 'PATCH'
  token?: string | null
  body?: unknown
  headers?: Record<string, string>
}

function payHeaders(token?: string | null, extra?: Record<string, string>) {
  const random = globalThis.crypto?.randomUUID?.() ?? `${Date.now()}`
  return {
    'content-type': 'application/json',
    accept: 'application/json',
    'x-app-code': 'WEB',
    'x-app-version': '1.0.0',
    'x-build-number': '1',
    'x-platform': 'WEB',
    'x-device-id': getOrCreateDeviceId(),
    'x-request-id': random,
    ...(token ? { authorization: `Bearer ${token}` } : {}),
    ...(extra ?? {}),
  }
}

/** JSON call to the payment backend, returns the standard envelope. */
export async function payRequest<T>(
  path: string,
  options: PayRequestOptions = {},
): Promise<ApiEnvelope<T>> {
  const response = await fetch(httpConfig.paymentBaseUrl + path, {
    method: options.method ?? 'GET',
    headers: payHeaders(options.token, options.headers),
    ...(options.body !== undefined ? { body: JSON.stringify(options.body) } : {}),
  })
  let payload: any = null
  try {
    payload = await response.json()
  } catch {
    payload = null
  }
  if (!response.ok || !payload?.success) {
    const code = payload?.error?.code ?? `HTTP_${response.status}`
    const message = payload?.error?.message ?? `Request failed with ${response.status}`
    throw new PayApiError(response.status, code, message)
  }
  return payload as ApiEnvelope<T>
}

/** HTML download call, used for the order receipt. */
export async function payRequestText(
  path: string,
  token: string,
): Promise<{ text: string; filename: string | null }> {
  const response = await fetch(httpConfig.paymentBaseUrl + path, {
    headers: payHeaders(token),
  })
  if (!response.ok) {
    let payload: any = null
    try {
      payload = await response.json()
    } catch {
      payload = null
    }
    const code = payload?.error?.code ?? `HTTP_${response.status}`
    const message = payload?.error?.message ?? `Request failed with ${response.status}`
    throw new PayApiError(response.status, code, message)
  }
  const disposition = response.headers.get('content-disposition') ?? ''
  const match = /filename="([^"]+)"/.exec(disposition)
  return { text: await response.text(), filename: match?.[1] ?? null }
}
