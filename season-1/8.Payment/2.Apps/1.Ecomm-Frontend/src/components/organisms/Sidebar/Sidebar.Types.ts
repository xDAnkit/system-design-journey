import type { ReactNode } from 'react'

export interface SidebarLink {
  label: string
  href: string
  active?: boolean
}

export interface SidebarProps {
  label: string
  title: string
  links: SidebarLink[]
  onNavigate: (href: string) => void
  footer?: ReactNode
}
