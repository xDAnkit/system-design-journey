import type { ReactNode } from 'react'

export interface ErrorBoundaryProps {
  title: string
  body: string
  retryLabel: string
  children?: ReactNode
}
