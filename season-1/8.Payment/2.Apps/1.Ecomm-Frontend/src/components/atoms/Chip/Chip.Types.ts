import type { ReactNode } from 'react'

export interface ChipProps {
  children?: ReactNode
  onRemove?: () => void
  removeLabel?: string
  className?: string
}
