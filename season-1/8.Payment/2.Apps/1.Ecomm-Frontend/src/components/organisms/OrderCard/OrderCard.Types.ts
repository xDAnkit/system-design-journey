import type { OrderSummary } from '@/types'

export interface OrderCardProps {
  order: OrderSummary
  statusLabel: string
  itemsText: string
  placedLabel: string
  openLabel: string
  onOpen: (id: string) => void
}
