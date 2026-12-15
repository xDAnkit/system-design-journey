export interface AutoCompleteItem {
  id: string
  label: string
}

export interface AutoCompleteProps {
  items: AutoCompleteItem[]
  label: string
  emptyLabel: string
  onPick: (label: string) => void
}
