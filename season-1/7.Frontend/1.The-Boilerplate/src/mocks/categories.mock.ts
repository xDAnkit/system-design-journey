import type { ProductCategory } from '@/types'

export interface CategoryItem {
  id: ProductCategory
  name: string
  count: number
}

export const categories: CategoryItem[] = [
  { id: 'electronics', name: 'Electronics', count: 128 },
  { id: 'fashion', name: 'Fashion', count: 342 },
  { id: 'home', name: 'Home and kitchen', count: 96 },
  { id: 'beauty', name: 'Beauty', count: 54 },
]
