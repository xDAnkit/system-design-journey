import type { ReactNode } from 'react'

export type TextSize = 'xs' | 'sm' | 'md' | 'lg'

export type TextTone = 'default' | 'muted' | 'brand' | 'danger' | 'success'

export type TextWeight = 'regular' | 'medium' | 'bold'

export interface TextProps {
  as?: 'p' | 'span' | 'div' | 'label'
  size?: TextSize
  tone?: TextTone
  weight?: TextWeight
  truncate?: boolean
  children?: ReactNode
  className?: string
}
