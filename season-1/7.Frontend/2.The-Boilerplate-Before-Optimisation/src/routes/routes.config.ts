import type { ComponentType } from 'react'
import { Customers as AdminCustomers } from '@/components/pages/admin/Customers'
import { Dashboard as AdminDashboard } from '@/components/pages/admin/Dashboard'
import { Orders as AdminOrders } from '@/components/pages/admin/Orders'
import { Products as AdminProducts } from '@/components/pages/admin/Products'
import { Cart } from '@/components/pages/customer/Cart'
import { ProductList } from '@/components/pages/customer/Catalog/ProductList'
import { Checkout } from '@/components/pages/customer/Checkout'
import { Dashboard as CustomerDashboard } from '@/components/pages/customer/Dashboard'
import { OrderList } from '@/components/pages/customer/Orders/OrderList'
import { Profile } from '@/components/pages/customer/account/Profile'
import { Signin } from '@/components/pages/customer/account/Signin'
import { Signup } from '@/components/pages/customer/account/Signup'
import { Home } from '@/components/pages/public/Home'
import { Dashboard as SellerDashboard } from '@/components/pages/seller/Dashboard'
import { Products as SellerProducts } from '@/components/pages/seller/Products'

export type RouteRole = 'public' | 'customer' | 'admin' | 'seller'

export type PageNavigate = (href: string) => void

export interface PageProps {
  onNavigate: PageNavigate
}

export type RouteElement = ComponentType<PageProps>

export interface AppRoute {
  path: string
  role: RouteRole
  element: RouteElement
}

/**
 * One row per page. Every page is imported eagerly.
 * Guards wrap these routes once an auth session exists.
 */
export const appRoutes: AppRoute[] = [
  { path: '/', role: 'public', element: Home },
  { path: '/signin', role: 'public', element: Signin },
  { path: '/signup', role: 'public', element: Signup },
  { path: '/catalog', role: 'public', element: ProductList },
  { path: '/account/profile', role: 'customer', element: Profile },
  { path: '/dashboard', role: 'customer', element: CustomerDashboard },
  { path: '/cart', role: 'customer', element: Cart },
  { path: '/checkout', role: 'customer', element: Checkout },
  { path: '/orders', role: 'customer', element: OrderList },
  { path: '/admin', role: 'admin', element: AdminDashboard },
  { path: '/admin/products', role: 'admin', element: AdminProducts },
  { path: '/admin/orders', role: 'admin', element: AdminOrders },
  { path: '/admin/customers', role: 'admin', element: AdminCustomers },
  { path: '/seller', role: 'seller', element: SellerDashboard },
  { path: '/seller/products', role: 'seller', element: SellerProducts },
]
