import type { ReactNode } from 'react'

export type BadgeTone = 'neutral' | 'brand' | 'success' | 'warning' | 'danger'

export interface BadgeProps {
  children?: ReactNode
  tone?: BadgeTone
  className?: string
}
