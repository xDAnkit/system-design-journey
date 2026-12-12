import type { ProductSummary, SiteChrome } from '@/types'

export interface ProductListProps {
  onNavigate: (href: string) => void
}

export interface PriceBand {
  value: string
  label: string
  min: number
  max: number
}

export type SortKey = 'featured' | 'price-asc' | 'price-desc' | 'rating'

export interface CatalogCategory {
  value: string
  label: string
  count: number
}

export interface CatalogData extends SiteChrome {
  cartCount: number
  products: ProductSummary[]
  categories: CatalogCategory[]
}
