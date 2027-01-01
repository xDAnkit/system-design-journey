export interface DropdownItem {
  value: string
  label: string
}

export interface DropdownProps {
  label: string
  value?: string
  items: DropdownItem[]
  onSelect: (value: string) => void
  className?: string
}
