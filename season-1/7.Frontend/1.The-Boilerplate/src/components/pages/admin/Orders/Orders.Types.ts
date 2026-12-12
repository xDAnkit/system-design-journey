export type PageStatus = 'idle' | 'loading' | 'ready' | 'error'

export interface OrdersState {
  status: PageStatus
  error?: string
}
