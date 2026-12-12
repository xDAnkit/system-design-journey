export interface RadioOption {
  value: string
  label: string
  disabled?: boolean
}

export interface RadioGroupProps {
  name: string
  legend: string
  value: string
  options: RadioOption[]
  disabled?: boolean
  onChange: (value: string) => void
  className?: string
}
