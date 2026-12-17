import type { ReactNode } from 'react'

export interface AuthLayoutProps {
  brand: string
  tagline: string
  footer?: ReactNode
  children?: ReactNode
}
