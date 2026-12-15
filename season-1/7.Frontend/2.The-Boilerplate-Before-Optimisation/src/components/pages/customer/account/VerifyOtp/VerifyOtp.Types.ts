export type PageStatus = 'idle' | 'loading' | 'ready' | 'error'

export interface VerifyOtpState {
  status: PageStatus
  error?: string
}
