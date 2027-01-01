import type { ReactNode } from 'react'

export interface AccordionItem {
  id: string
  title: string
  content: ReactNode
}

export interface AccordionProps {
  items: AccordionItem[]
  label: string
  openId?: string
  onToggle: (id: string) => void
  className?: string
}
