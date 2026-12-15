import type { OrderSummary } from '@/types'
import { orders } from './orders.mock'

/**
 * Admin sees the same rows plus a customer column.
 * Kept as one list so page code cannot drift from customer data.
 */
export const adminOrders: OrderSummary[] = orders
