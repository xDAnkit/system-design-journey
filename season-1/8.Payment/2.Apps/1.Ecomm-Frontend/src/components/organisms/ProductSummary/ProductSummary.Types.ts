import type { ColorSwatchOption } from '@/components/molecules'
import type { ProductSummary } from '@/types'

export interface ProductSummaryProps {
  product: ProductSummary
  ratingLabel: string
  colorsLabel: string
  colors: ColorSwatchOption[]
  selectedColor: string
  quantityLabel: string
  decreaseLabel: string
  increaseLabel: string
  inStockLabel: string
  soldOutLabel: string
  addLabel: string
  buyLabel: string
  quantity: number
  onChangeColor: (color: string) => void
  onChangeQuantity: (value: number) => void
  onAdd: () => void
  onBuy: () => void
}
