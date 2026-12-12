import type { OrderSummary } from '@/types'

export const orders: OrderSummary[] = [
  {
    id: 'ORD-4211',
    status: 'placed',
    total: 6748,
    itemCount: 2,
    placedAt: '2026-12-08',
    customer: 'Aarav Sharma',
  },
  {
    id: 'ORD-4188',
    status: 'shipped',
    total: 8999,
    itemCount: 1,
    placedAt: '2026-12-04',
    customer: 'Meera Iyer',
  },
  {
    id: 'ORD-4050',
    status: 'delivered',
    total: 2048,
    itemCount: 3,
    placedAt: '2026-11-21',
    customer: 'Rohit Nair',
  },
  {
    id: 'ORD-3990',
    status: 'cancelled',
    total: 1299,
    itemCount: 1,
    placedAt: '2026-11-12',
    customer: 'Sana Qureshi',
  },
]
