import type { ReactNode } from 'react'

export interface FormFieldProps {
  id: string
  label: string
  hint?: string
  error?: string
  required?: boolean
  children?: ReactNode
  className?: string
}
