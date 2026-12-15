export type PageStatus = 'idle' | 'loading' | 'ready' | 'error'

export interface ResetPasswordState {
  status: PageStatus
  error?: string
}
