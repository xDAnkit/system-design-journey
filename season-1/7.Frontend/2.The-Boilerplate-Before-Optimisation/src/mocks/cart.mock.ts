import type { ProductSummary } from '@/types'
import { products } from './products.mock'

export interface CartLine {
  id: string
  product: ProductSummary
  quantity: number
  maxQuantity: number
}

function product(id: string) {
  const hit = products.find((item) => item.id === id)
  if (!hit) throw new Error(`missing mock product ${id}`)
  return hit
}

export const cartLines: CartLine[] = [
  { id: 'l1', product: product('p1'), quantity: 1, maxQuantity: 5 },
  { id: 'l2', product: product('p4'), quantity: 2, maxQuantity: 10 },
  { id: 'l3', product: product('p8'), quantity: 1, maxQuantity: 3 },
]
