import type { ReactNode } from 'react'

export type LinkTone = 'default' | 'muted'

export interface LinkProps {
  href: string
  children?: ReactNode
  external?: boolean
  tone?: LinkTone
  className?: string
}
