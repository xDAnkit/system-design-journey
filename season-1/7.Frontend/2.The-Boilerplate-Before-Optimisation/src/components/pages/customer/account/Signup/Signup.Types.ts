export type PageStatus = 'idle' | 'loading' | 'ready' | 'error'

export interface SignupState {
  status: PageStatus
  error?: string
}
