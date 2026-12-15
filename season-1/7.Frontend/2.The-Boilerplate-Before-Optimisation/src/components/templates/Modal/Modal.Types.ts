import type { ReactNode } from 'react'

export interface ModalProps {
  open: boolean
  title: string
  closeLabel: string
  footer?: ReactNode
  children?: ReactNode
  onClose: () => void
}
