import type { ReactNode } from 'react'

export interface AdminLayoutProps {
  title: string
  subtitle?: string
  sidebar?: ReactNode
  actions?: ReactNode
  children?: ReactNode
}
