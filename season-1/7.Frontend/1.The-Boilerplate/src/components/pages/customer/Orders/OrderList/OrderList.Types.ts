export type PageStatus = 'idle' | 'loading' | 'ready' | 'error'

export interface OrderListState {
  status: PageStatus
  error?: string
}
