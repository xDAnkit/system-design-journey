import type { ReactNode } from 'react'

export interface CarouselProps {
  label: string
  previousLabel: string
  nextLabel: string
  children?: ReactNode
  onPrevious: () => void
  onNext: () => void
  className?: string
}
