import type { ProductSummary, SiteChrome } from '@/types'

export interface HomeProps {
  onNavigate: (href: string) => void
}

export interface HomeData extends SiteChrome {
  cartCount: number
  picks: ProductSummary[]
}
