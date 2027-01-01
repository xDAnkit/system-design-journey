export interface MenuItem {
  label: string
  href?: string
  onSelect?: () => void
  disabled?: boolean
}

export interface MenuProps {
  items: MenuItem[]
  label: string
  className?: string
}
