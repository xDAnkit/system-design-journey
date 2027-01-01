import type { SelectOption } from '@/components/molecules'

export interface SortBarProps {
  label: string
  countText: string
  sortLabel: string
  value: string
  options: SelectOption[]
  onChange: (value: string) => void
}
