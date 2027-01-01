import type { AddressSummary } from '@/types'

export interface CheckoutAddressProps {
  addresses: AddressSummary[]
  selectedId: string
  legend: string
  addLabel: string
  emptyLabel: string
  onSelect: (id: string) => void
  onAdd: () => void
}
