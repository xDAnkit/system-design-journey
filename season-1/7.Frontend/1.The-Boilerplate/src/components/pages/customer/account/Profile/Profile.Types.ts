export type PageStatus = 'idle' | 'loading' | 'ready' | 'error'

export interface ProfileState {
  status: PageStatus
  error?: string
}
