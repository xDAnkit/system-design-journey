import type { ReactNode } from 'react'

export interface HeaderProps {
  brand: string
  cartCount: number
  cartLabel: string
  accountLabel: string
  searchValue: string
  searchLabel: string
  searchPlaceholder: string
  searchSubmitLabel: string
  onSearch: (value: string) => void
  onOpenCart: () => void
  onOpenAccount: () => void
  children?: ReactNode
}
