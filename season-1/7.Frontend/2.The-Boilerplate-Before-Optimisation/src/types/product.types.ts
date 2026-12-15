export type ProductCategory = 'electronics' | 'fashion' | 'home' | 'beauty'

export type ProductTag = 'new' | 'bestseller' | 'limited'

export interface ProductSummary {
  id: string
  name: string
  brand: string
  category: ProductCategory
  price: number
  compareAt?: number
  rating: number
  reviewCount: number
  image: string
  inStock: boolean
  tag?: ProductTag
}
