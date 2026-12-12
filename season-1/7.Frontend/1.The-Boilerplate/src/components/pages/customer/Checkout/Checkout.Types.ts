import type { AddressSummary, ProductSummary, SiteChrome } from '@/types'

export interface CheckoutProps {
  onNavigate: (href: string) => void
}

export interface CheckoutSummary {
  itemsTotal: number
  discount: number
  shipping: number
  tax: number
  total: number
}

export interface CheckoutLine {
  id: string
  product: ProductSummary
  quantity: number
}

export interface CheckoutData extends SiteChrome {
  addresses: AddressSummary[]
  lines: CheckoutLine[]
}
