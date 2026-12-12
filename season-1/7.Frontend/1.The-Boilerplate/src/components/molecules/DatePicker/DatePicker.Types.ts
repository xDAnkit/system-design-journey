export interface DatePickerProps {
  id?: string
  name?: string
  label: string
  value: string
  min?: string
  max?: string
  disabled?: boolean
  onChange: (value: string) => void
  className?: string
}
