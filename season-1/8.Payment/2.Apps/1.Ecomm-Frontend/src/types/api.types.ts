export interface Paginated<T> {
  items: T[]
  totalCount: number
}

export type RequestStatus = 'idle' | 'loading' | 'ready' | 'error'
