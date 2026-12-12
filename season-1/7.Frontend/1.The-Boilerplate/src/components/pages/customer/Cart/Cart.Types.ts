import type { ProductSummary, SiteChrome } from '@/types'

export interface CartLine {
  id: string
  product: ProductSummary
  quantity: number
  maxQuantity: number
}

export interface CartProps {
  onNavigate: (href: string) => void
}

export interface CartTotals {
  itemsTotal: number
  discount: number
  shipping: number
  tax: number
  total: number
}

export interface CartData extends SiteChrome {
  lines: CartLine[]
}
