import type { ProductSummary } from '@/types'

export interface ProductCardProps {
  product: ProductSummary
  ratingLabel: string
  addLabel: string
  soldOutLabel: string
  onOpen: (id: string) => void
  onAdd: (id: string) => void
}
