export interface FilterOption {
  value: string
  label: string
  count?: number
}

export interface FilterPanelProps {
  label: string
  categoriesLabel: string
  categories: FilterOption[]
  selectedCategories: string[]
  onToggleCategory: (value: string) => void
  priceLabel: string
  priceOptions: FilterOption[]
  selectedPrice: string
  onSelectPrice: (value: string) => void
  stockLabel: string
  inStockOnly: boolean
  onToggleStock: (checked: boolean) => void
  clearLabel: string
  onClear: () => void
}
