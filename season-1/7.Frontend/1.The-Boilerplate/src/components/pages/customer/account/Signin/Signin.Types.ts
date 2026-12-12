export type PageStatus = 'idle' | 'loading' | 'ready' | 'error'

export interface SigninState {
  status: PageStatus
  error?: string
}
