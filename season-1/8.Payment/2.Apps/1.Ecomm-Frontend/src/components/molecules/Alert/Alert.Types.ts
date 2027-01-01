import type { ReactNode } from 'react'

export type AlertTone = 'info' | 'success' | 'warning' | 'danger'

export interface AlertProps {
  title: string
  children?: ReactNode
  tone?: AlertTone
  className?: string
}
