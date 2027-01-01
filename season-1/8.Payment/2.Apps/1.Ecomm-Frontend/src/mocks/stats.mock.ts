/**
 * Dashboard numbers. Shape is shared by admin, seller and customer pages.
 */
export interface StatItem {
  id: string
  label: string
  value: string
  delta: number
  hint: string
}

export const adminStats: StatItem[] = [
  { id: 's1', label: 'Revenue today', value: '1,24,500', delta: 12.4, hint: 'vs yesterday' },
  { id: 's2', label: 'Orders', value: '318', delta: 4.1, hint: 'vs yesterday' },
  { id: 's3', label: 'Customers', value: '9,412', delta: 1.8, hint: 'vs last week' },
  { id: 's4', label: 'Conversion', value: '3.2%', delta: -0.4, hint: 'vs last week' },
]

export const sellerStats: StatItem[] = [
  { id: 's1', label: 'Sales today', value: '42,900', delta: 8.2, hint: 'vs yesterday' },
  { id: 's2', label: 'Orders to pack', value: '14', delta: 0, hint: 'unchanged' },
  { id: 's3', label: 'Payout pending', value: '18,300', delta: 2.6, hint: 'vs last payout' },
]

export const customerStats: StatItem[] = [
  { id: 's1', label: 'Orders placed', value: '12', delta: 0, hint: 'lifetime' },
  { id: 's2', label: 'In transit', value: '2', delta: 0, hint: 'on the way' },
  { id: 's3', label: 'Saved cards', value: '1', delta: 0, hint: 'ready at checkout' },
]
