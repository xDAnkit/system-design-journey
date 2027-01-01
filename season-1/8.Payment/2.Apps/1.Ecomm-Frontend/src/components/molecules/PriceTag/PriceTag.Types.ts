export type PriceTagSize = 'sm' | 'md' | 'lg'

export interface PriceTagProps {
  amount: number
  currency?: string
  locale?: string
  compareAt?: number
  size?: PriceTagSize
  className?: string
}
