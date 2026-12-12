import type { ProductSummary } from '@/types'

/**
 * Stand-in for a product image. Real data comes from the API later.
 * Colours live in mock data, never in a styles file.
 */
function cover(label: string, background: string, ink: string) {
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480">' +
    `<rect width="480" height="480" fill="${background}"/>` +
    `<circle cx="240" cy="205" r="96" fill="${ink}" opacity="0.18"/>` +
    `<text x="240" y="222" font-family="Georgia, serif" font-size="40" fill="${ink}" text-anchor="middle">${label}</text>` +
    '</svg>'

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

export const products: ProductSummary[] = [
  {
    id: 'p1',
    name: 'Aurora Wireless Headphones',
    brand: 'Nova Audio',
    category: 'electronics',
    price: 4999,
    compareAt: 7999,
    rating: 4.6,
    reviewCount: 1284,
    image: cover('Aurora', '#e7edf7', '#1b3a6b'),
    inStock: true,
    tag: 'bestseller',
  },
  {
    id: 'p2',
    name: 'Terra Cotton Shirt',
    brand: 'Loom and Co',
    category: 'fashion',
    price: 1299,
    compareAt: 1899,
    rating: 4.3,
    reviewCount: 342,
    image: cover('Terra', '#eef1e6', '#3f5130'),
    inStock: true,
    tag: 'new',
  },
  {
    id: 'p3',
    name: 'Halo Desk Lamp',
    brand: 'Brightside',
    category: 'home',
    price: 2450,
    rating: 4.7,
    reviewCount: 210,
    image: cover('Halo', '#fbf1e2', '#7a5320'),
    inStock: true,
  },
  {
    id: 'p4',
    name: 'Glow Serum 30ml',
    brand: 'Petal Lab',
    category: 'beauty',
    price: 899,
    compareAt: 1199,
    rating: 4.1,
    reviewCount: 876,
    image: cover('Glow', '#fbe9ee', '#8a2f4c'),
    inStock: true,
  },
  {
    id: 'p5',
    name: 'Pulse Smart Watch',
    brand: 'Kinetik',
    category: 'electronics',
    price: 8999,
    rating: 4.5,
    reviewCount: 2310,
    image: cover('Pulse', '#e6eef0', '#1f4a51'),
    inStock: true,
    tag: 'limited',
  },
  {
    id: 'p6',
    name: 'Weave Throw Blanket',
    brand: 'Loom and Co',
    category: 'home',
    price: 1750,
    rating: 4.4,
    reviewCount: 98,
    image: cover('Weave', '#f2ece4', '#5a4632'),
    inStock: true,
  },
  {
    id: 'p7',
    name: 'Daily Canvas Sneakers',
    brand: 'Stride',
    category: 'fashion',
    price: 2999,
    compareAt: 3999,
    rating: 4.2,
    reviewCount: 560,
    image: cover('Daily', '#eceef4', '#2f3550'),
    inStock: true,
  },
  {
    id: 'p8',
    name: 'Clay Mug Set of 2',
    brand: 'Brightside',
    category: 'home',
    price: 749,
    rating: 4.8,
    reviewCount: 64,
    image: cover('Clay', '#f4e9e4', '#6b3a2a'),
    inStock: false,
  },
]

export function findProduct(id: string) {
  return products.find((product) => product.id === id)
}
