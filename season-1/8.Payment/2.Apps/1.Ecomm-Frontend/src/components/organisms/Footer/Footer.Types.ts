import type { MenuItem } from '@/components/molecules'

export interface FooterColumn {
  id: string
  title: string
  items: MenuItem[]
}

export interface FooterProps {
  brand: string
  tagline: string
  columns: FooterColumn[]
  legal: string
}
