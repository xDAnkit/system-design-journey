import type { AddressSummary, UserSummary } from '@/types'

export const currentUser: UserSummary = {
  id: 'u1',
  name: 'Aarav Sharma',
  email: 'aarav@example.com',
  role: 'customer',
}

export const users: UserSummary[] = [
  currentUser,
  { id: 'u2', name: 'Meera Iyer', email: 'meera@example.com', role: 'admin' },
  { id: 'u3', name: 'Loom and Co', email: 'seller@example.com', role: 'seller' },
  { id: 'u4', name: 'Rohit Nair', email: 'rohit@example.com', role: 'customer' },
  { id: 'u5', name: 'Sana Qureshi', email: 'sana@example.com', role: 'customer' },
]

export const addresses: AddressSummary[] = [
  {
    id: 'a1',
    label: 'Home',
    line1: '42 Palm Grove, Indiranagar',
    city: 'Bengaluru',
    state: 'Karnataka',
    pincode: '560038',
    phone: '+91 90000 11111',
  },
  {
    id: 'a2',
    label: 'Office',
    line1: '7th Floor, Orion Tower, Hitech City',
    city: 'Hyderabad',
    state: 'Telangana',
    pincode: '500081',
    phone: '+91 90000 22222',
  },
]
