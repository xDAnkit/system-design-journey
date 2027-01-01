import type { ReactNode } from 'react'

export interface EmptyStateProps {
  title: string
  body: string
  actionLabel?: string
  children?: ReactNode
  onAction?: () => void
}
