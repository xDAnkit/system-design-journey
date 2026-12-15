export type PageStatus = 'idle' | 'loading' | 'ready' | 'error'

export interface CustomersState {
  status: PageStatus
  error?: string
}
