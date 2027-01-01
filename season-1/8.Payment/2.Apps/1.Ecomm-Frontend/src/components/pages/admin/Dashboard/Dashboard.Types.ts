import type { OrderSummary } from '@/types'

export interface DashboardProps {
  onNavigate: (href: string) => void
}

export interface KpiStat {
  id: string
  label: string
  value: string
  delta: number
  hint: string
}

export interface DashboardData {
  stats: KpiStat[]
  orders: OrderSummary[]
}
