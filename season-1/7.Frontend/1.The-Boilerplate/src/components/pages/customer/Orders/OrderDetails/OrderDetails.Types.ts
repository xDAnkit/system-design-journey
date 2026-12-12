export type PageStatus = 'idle' | 'loading' | 'ready' | 'error'

export interface OrderDetailsState {
  status: PageStatus
  error?: string
}
