export type PageStatus = 'idle' | 'loading' | 'ready' | 'error'

export interface DashboardState {
  status: PageStatus
  error?: string
}
