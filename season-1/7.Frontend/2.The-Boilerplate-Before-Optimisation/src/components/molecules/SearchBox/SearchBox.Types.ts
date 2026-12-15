export interface SearchBoxProps {
  value: string
  label: string
  placeholder: string
  submitLabel: string
  onChange: (value: string) => void
  onSubmit: (value: string) => void
  className?: string
}
