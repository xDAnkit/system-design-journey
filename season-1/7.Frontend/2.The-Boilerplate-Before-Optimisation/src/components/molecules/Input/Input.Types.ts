export type InputSize = 'sm' | 'md'

export type InputTone = 'default' | 'error'

export type InputType = 'text' | 'email' | 'password' | 'number' | 'search' | 'tel' | 'url'

export interface InputProps {
  id?: string
  name?: string
  type?: InputType
  value?: string
  placeholder?: string
  size?: InputSize
  tone?: InputTone
  disabled?: boolean
  readOnly?: boolean
  required?: boolean
  autoComplete?: string
  ariaLabel?: string
  ariaDescribedBy?: string
  onChange?: (value: string) => void
  className?: string
}
