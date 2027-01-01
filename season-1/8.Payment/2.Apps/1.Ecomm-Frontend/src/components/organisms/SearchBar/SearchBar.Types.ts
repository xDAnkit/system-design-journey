import type { AutoCompleteItem } from '../AutoComplete/AutoComplete.Types'

export interface SearchBarProps {
  value: string
  label: string
  placeholder: string
  submitLabel: string
  suggestionsLabel: string
  emptyLabel: string
  suggestions: AutoCompleteItem[]
  onChange: (value: string) => void
  onSubmit: (value: string) => void
}
