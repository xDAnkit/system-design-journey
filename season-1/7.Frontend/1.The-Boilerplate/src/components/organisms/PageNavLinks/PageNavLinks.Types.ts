export interface PageNavItem {
  label: string
  href: string
  active?: boolean
}

export interface PageNavLinksProps {
  label: string
  items: PageNavItem[]
  onNavigate: (href: string) => void
}
