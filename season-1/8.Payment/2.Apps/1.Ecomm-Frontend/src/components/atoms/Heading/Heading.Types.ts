import type { ReactNode } from 'react'

export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6

export type HeadingSize = 'sm' | 'md' | 'lg' | 'xl'

export interface HeadingProps {
  level?: HeadingLevel
  size?: HeadingSize
  children?: ReactNode
  className?: string
}
