import { httpConfig } from './http.config'

export class HttpError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'HttpError'
    this.status = status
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
