/**
 * TODO: store the token from the auth service here.
 */
export interface SessionInfo {
  userId: string | null
  token: string | null
}

export function readSession(): SessionInfo {
  return { userId: null, token: null }
}

export function clearSession(): void {
  // TODO: remove the stored token
}
