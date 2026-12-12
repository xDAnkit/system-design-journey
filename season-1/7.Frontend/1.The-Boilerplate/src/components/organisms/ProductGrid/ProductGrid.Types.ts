import type { ProductSummary } from '@/types'

export interface ProductGridProps {
  products: ProductSummary[]
  label: string
  emptyLabel: string
  ratingLabel: string
  addLabel: string
  soldOutLabel: string
  onOpen: (id: string) => void
  onAdd: (id: string) => void
}
