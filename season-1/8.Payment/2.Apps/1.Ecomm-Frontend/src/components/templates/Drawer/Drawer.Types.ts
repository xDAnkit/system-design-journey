import type { ReactNode } from 'react'

export type DrawerSide = 'left' | 'right'

export interface DrawerProps {
  open: boolean
  title: string
  closeLabel: string
  side?: DrawerSide
  children?: ReactNode
  onClose: () => void
}
