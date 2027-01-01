export interface TabItem {
  value: string
  label: string
  disabled?: boolean
}

export interface TabBarProps {
  items: TabItem[]
  value: string
  label: string
  onChange: (value: string) => void
  className?: string
}
