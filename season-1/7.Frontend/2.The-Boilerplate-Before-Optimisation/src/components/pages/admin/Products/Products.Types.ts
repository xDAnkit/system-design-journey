export type PageStatus = 'idle' | 'loading' | 'ready' | 'error'

export interface ProductsState {
  status: PageStatus
  error?: string
}
