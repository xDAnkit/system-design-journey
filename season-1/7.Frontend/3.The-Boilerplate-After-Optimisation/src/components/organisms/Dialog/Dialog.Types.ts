import type { ReactNode } from 'react'

export interface DialogProps {
  open: boolean
  title: string
  description?: string
  closeLabel: string
  children?: ReactNode
  onClose: () => void
}
