export interface TextareaProps {
  id?: string
  name?: string
  value?: string
  placeholder?: string
  rows?: number
  maxLength?: number
  disabled?: boolean
  required?: boolean
  ariaLabel?: string
  ariaDescribedBy?: string
  onChange?: (value: string) => void
  className?: string
}
