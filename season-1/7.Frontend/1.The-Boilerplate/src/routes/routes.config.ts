export type RouteRole = 'public' | 'customer' | 'admin' | 'seller'

export interface AppRoute {
  path: string
  role: RouteRole
  lazy: boolean
  element?: unknown
}

/**
 * One row per page. Add the element here once react-router is installed.
 * TODO: replace the placeholder rows with real lazy imports.
 */
export const appRoutes: AppRoute[] = [
  { path: '/', role: 'public', lazy: false },
  { path: '/signin', role: 'public', lazy: true },
  { path: '/signup', role: 'public', lazy: true },
  { path: '/account/profile', role: 'customer', lazy: true },
  { path: '/dashboard', role: 'customer', lazy: true },
  { path: '/cart', role: 'customer', lazy: true },
  { path: '/checkout', role: 'customer', lazy: true },
  { path: '/orders', role: 'customer', lazy: true },
  { path: '/admin', role: 'admin', lazy: true },
  { path: '/admin/products', role: 'admin', lazy: true },
  { path: '/admin/orders', role: 'admin', lazy: true },
  { path: '/seller', role: 'seller', lazy: true },
]
