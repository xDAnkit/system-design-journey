export interface SiteLink {
  label: string
  href: string
}

export interface SiteFooterColumn {
  id: string
  title: string
  items: SiteLink[]
}

export interface SiteChrome {
  brand: string
  tagline: string
  legal: string
  columns: SiteFooterColumn[]
}
