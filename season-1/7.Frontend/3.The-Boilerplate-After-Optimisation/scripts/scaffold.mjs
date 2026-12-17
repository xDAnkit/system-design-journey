#!/usr/bin/env node
/**
 * Generates the frontend skeleton from the manifest below.
 *
 * Rules:
 * - Existing files are never overwritten.
 * - Generated code imports nothing that is not installed yet, so the app
 *   keeps building while packages are still being decided.
 * - Package dependent files (slice, saga, router, store) are comment only.
 *
 * Usage:
 *   node scripts/scaffold.mjs --dry-run   list what would be written
 *   node scripts/scaffold.mjs             write the missing files
 *   node scripts/scaffold.mjs --force     rewrite generated files, this drops hand edits
 */
import { existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

const ROOT = process.cwd()
const DRY = process.argv.includes('--dry-run')
const FORCE = process.argv.includes('--force')

let created = 0
let skipped = 0
let removed = 0

// Older skeleton wrote X.Styles.ts. CSS Modules replaced it.
const STALE_STYLE = /export const root: CSSProperties = \{\}/

function removeStaleStyle(dir, name) {
  const rel = dir + name + '.Styles.ts'
  const path = join(ROOT, rel)
  if (!existsSync(path)) return
  if (!STALE_STYLE.test(readFileSync(path, 'utf8'))) return
  if (DRY) {
    removed += 1
    console.log('would remove ' + rel)
    return
  }
  unlinkSync(path)
  removed += 1
}

function write(rel, content) {
  const path = join(ROOT, rel)
  if (existsSync(path) && !FORCE) {
    skipped += 1
    return
  }
  if (DRY) {
    created += 1
    console.log('would write ' + rel)
    return
  }
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, content, 'utf8')
  created += 1
}

function header(layer, purpose, todo) {
  return (
    '/**\n' +
    ' * Layer: ' + layer + '\n' +
    ' * Purpose: ' + purpose + '\n' +
    ' * Used by: TODO wire a parent when the feature lands\n' +
    ' * TODO: ' + todo + '\n' +
    ' */\n\n'
  )
}

/* ---------------------------------------------------------------- manifest */

const ATOMS = [
  ['Icon', 'renders one svg from the icon set'],
  ['Text', 'typography scale wrapper'],
  ['Heading', 'section level heading'],
  ['Button', 'single click action'],
  ['Badge', 'small status label'],
  ['Chip', 'removable filter value'],
  ['Avatar', 'user or brand image with fallback'],
  ['Image', 'image with ratio and lazy load'],
  ['Spinner', 'loading indicator'],
  ['Divider', 'horizontal or vertical separator'],
  ['ProgressBar', 'linear progress value'],
  ['Skeleton', 'shimmer block for loading state'],
  ['Link', 'internal or external navigation'],
  ['Tooltip', 'short hint on hover or focus'],
]

const MOLECULES = [
  ['ButtonGroup', 'row of related actions'],
  ['Input', 'single line text field'],
  ['Textarea', 'multi line text field'],
  ['Select', 'one value from a list'],
  ['Checkbox', 'boolean toggle in a form'],
  ['RadioGroup', 'one value from a few options'],
  ['Switch', 'on off setting'],
  ['FormField', 'label, control, error and hint'],
  ['SearchBox', 'input with search action'],
  ['PriceTag', 'price with discount and currency'],
  ['Rating', 'star score display'],
  ['QuantityStepper', 'plus minus quantity control'],
  ['Breadcrumb', 'path back to parent pages'],
  ['TabBar', 'switch between local views'],
  ['Pagination', 'page navigation control'],
  ['Menu', 'list of navigation entries'],
  ['Dropdown', 'menu opened from a trigger'],
  ['Toast', 'short lived feedback message'],
  ['Alert', 'inline message with a tone'],
  ['Accordion', 'collapsible content section'],
  ['Carousel', 'horizontally paged content'],
  ['FilePicker', 'choose a file from the device'],
  ['DatePicker', 'pick one calendar date'],
  ['ColorSwatch', 'pick one product colour'],
]

const ORGANISMS = [
  ['Header', 'top bar with brand, search and account'],
  ['Footer', 'links, policies and contact'],
  ['Sidebar', 'section navigation for admin and seller'],
  ['SearchBar', 'global search with suggestions'],
  ['AutoComplete', 'suggestion list for a text query'],
  ['PageNavLinks', 'page level navigation links'],
  ['HeroBanner', 'first screen promotion'],
  ['ProductCard', 'one product in a grid'],
  ['ProductGrid', 'responsive grid of product cards'],
  ['ProductGallery', 'image gallery for one product'],
  ['ProductSummary', 'title, price, rating and buy action'],
  ['CartLineItem', 'one editable line in the cart'],
  ['CartSummary', 'totals, tax and checkout action'],
  ['CheckoutAddress', 'pick or add a delivery address'],
  ['CheckoutPayment', 'pick a payment method'],
  ['OrderCard', 'one order in a list'],
  ['OrderTracker', 'status steps for one order'],
  ['OrderSupport', 'raise or track a support request'],
  ['FilterPanel', 'filters for a product list'],
  ['SortBar', 'sort order for a product list'],
  ['ImagePreview', 'zoom view for an image'],
  ['Dialog', 'modal confirmation or form'],
  ['NotificationBell', 'bell with unread count'],
  ['UserMenu', 'account menu for the current user'],
  ['AuthForm', 'shared sign in and sign up form'],
  ['DataTable', 'table with sort and paging'],
  ['StatsCard', 'one metric with trend'],
  ['KpiRow', 'row of stats cards'],
  ['EmptyStateBlock', 'empty result with next action'],
]

// Organisms with their own X.Service.ts. Only these may load data.
const ORGANISM_SERVICES = ['Header', 'HeroBanner', 'ProductGrid', 'NotificationBell']

const TEMPLATES = [
  ['MainLayout', 'public and customer shell'],
  ['AuthLayout', 'centered shell for account pages'],
  ['AdminLayout', 'shell with sidebar for admin'],
  ['Modal', 'overlay with one focused task'],
  ['Drawer', 'side sheet for filters and menus'],
  ['Shimmer', 'loading placeholder for a block'],
  ['ErrorView', 'page level error state'],
  ['EmptyState', 'page level empty state'],
  ['ConfirmDialog', 'yes no dialog with a message'],
  ['ErrorBoundary', 'catches render errors'],
]

// [path under src/components/pages, name, layout, keeps state, purpose]
const PAGES = [
  ['customer/account/Signin', 'Signin', 'AuthLayout', true, 'sign in form'],
  ['customer/account/Signup', 'Signup', 'AuthLayout', true, 'create an account'],
  ['customer/account/ResetPassword', 'ResetPassword', 'AuthLayout', true, 'request a reset link'],
  ['customer/account/VerifyOtp', 'VerifyOtp', 'AuthLayout', true, 'enter the one time code'],
  ['customer/account/Profile', 'Profile', 'MainLayout', false, 'read and edit the profile'],
  ['customer/Dashboard', 'Dashboard', 'MainLayout', true, 'customer home with recent activity'],
  ['customer/Cart', 'Cart', 'MainLayout', true, 'edit the cart and see totals'],
  ['customer/Checkout', 'Checkout', 'MainLayout', true, 'address, payment and place order'],
  ['customer/Orders/OrderList', 'OrderList', 'MainLayout', true, 'all orders of the customer'],
  ['customer/Orders/OrderDetails', 'OrderDetails', 'MainLayout', true, 'one order with items and status'],
  ['admin/Dashboard', 'Dashboard', 'AdminLayout', true, 'store health and today numbers'],
  ['admin/Products', 'Products', 'AdminLayout', true, 'catalog list with actions'],
  ['admin/Orders', 'Orders', 'AdminLayout', true, 'all orders with status control'],
  ['admin/Customers', 'Customers', 'AdminLayout', true, 'customer list with roles'],
  ['seller/Dashboard', 'Dashboard', 'MainLayout', true, 'seller home with payouts'],
  ['seller/Products', 'Products', 'MainLayout', true, 'seller catalog and stock'],
]

// Planned pages. One marker file each, no skeleton yet.
const PAGES_PLANNED = [
  'customer/Orders/OrderSuccess',
  'customer/Orders/OrderTracking',
  'customer/Orders/OrderSupport',
  'customer/Orders/ReturnRequest',
  'customer/account/Addresses',
  'customer/account/PaymentMethods',
  'customer/Catalog/ProductList',
  'customer/Catalog/ProductDetails',
  'customer/Catalog/SearchResults',
  'customer/Catalog/Wishlist',
  'admin/Settings',
  'admin/Inventory',
  'admin/Coupons',
  'admin/Reviews',
  'seller/Orders',
  'seller/Payouts',
  'seller/Settings',
  'public/Home',
  'public/NotFound',
  'public/Forbidden',
]

// [folder, type name, method, shape]
const SERVICES = [
  ['auth', 'Session', 'getSession', 'single'],
  ['user', 'User', 'getProfile', 'single'],
  ['product', 'Product', 'listProducts', 'page'],
  ['search', 'Suggestion', 'listSuggestions', 'list'],
  ['cart', 'CartLine', 'listCartLines', 'list'],
  ['order', 'Order', 'listOrders', 'page'],
  ['payment', 'PaymentMethod', 'listPaymentMethods', 'list'],
  ['coupon', 'Coupon', 'listCoupons', 'list'],
  ['review', 'Review', 'listReviews', 'list'],
  ['address', 'Address', 'listAddresses', 'list'],
  ['wishlist', 'WishlistItem', 'listWishlist', 'list'],
  ['upload', 'UploadResult', 'uploadFile', 'single'],
  ['pdf', 'PdfDocument', 'buildInvoice', 'single'],
  ['notifications', 'ToastMessage', 'listToasts', 'list'],
  ['i18n', 'Locale', 'getLocale', 'single'],
  ['device', 'DeviceInfo', 'getDeviceInfo', 'single'],
  ['rbac', 'Permission', 'listPermissions', 'list'],
  ['analytics', 'AnalyticsEvent', 'listEvents', 'list'],
  ['logger', 'LogEntry', 'listLogs', 'list'],
]

// [name, params, returned object]
const HOOKS = [
  ['useMediaQuery', 'query: string', '{ query, matches: false }'],
  ['useRouteLocation', '', "{ pathname: '/', search: '' }"],
  ['useDeviceInfo', '', '{ isMobile: false, isDesktop: true }'],
  ['useLocalStorage', 'key: string', '{ key, value: null }'],
  ['useSession', '', '{ user: null }'],
  ['useI18N', '', "{ locale: 'en', t: (key: string) => key }"],
  ['useRBAC', 'permission: string', '{ permission, allowed: false }'],
  ['useDebounce', 'value: string', '{ value }'],
  ['useClickOutside', 'target: string', '{ target }'],
  ['useIntersection', '', '{ isVisible: false }'],
  ['usePagination', 'total: number', '{ total, page: 1 }'],
  ['useCart', '', '{ lines: [] }'],
  ['useAuth', '', '{ user: null }'],
  ['useTheme', '', "{ theme: 'light' as const }"],
  ['useToast', '', '{ message: null }'],
]

const UTILS = [
  ['Date', 'formatDate', 'value: Date', 'value.toISOString().slice(0, 10)'],
  ['Array', 'unique', 'items: string[]', '[...new Set(items)]'],
  ['Object', 'isEmpty', 'value: Record<string, unknown>', 'Object.keys(value).length === 0'],
  ['Compression', 'compressText', 'value: string', 'value'],
  ['Format', 'formatCurrency', 'value: number', "'INR ' + value.toFixed(2)"],
  ['Validation', 'isEmail', 'value: string', '/^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$/.test(value)'],
  ['Id', 'createId', 'prefix: string', "prefix + '-' + Math.random().toString(36).slice(2, 10)"],
]

// [name, value shape, initial value]
const CONTEXTS = [
  ['Auth', '{ user: string | null }', '{ user: null }'],
  ['Theme', "{ theme: 'light' | 'dark' }", "{ theme: 'light' }"],
  ['Cart', '{ itemCount: number }', '{ itemCount: 0 }'],
  ['Toast', '{ message: string | null }', '{ message: null }'],
]

// [file, type, extra fields, const name, one row]
const MOCKS = [
  ['products.mock.ts', 'MockProduct', 'name: string\n  price: number', 'products', "{ id: 'p1', name: 'Demo product', price: 499 }"],
  ['orders.mock.ts', 'MockOrder', "status: 'placed'\n  total: number", 'orders', "{ id: 'o1', status: 'placed', total: 1499 }"],
  ['cart.mock.ts', 'MockCartLine', 'productId: string\n  quantity: number', 'cartLines', "{ id: 'l1', productId: 'p1', quantity: 2 }"],
  ['users.mock.ts', 'MockUser', "name: string\n  role: 'customer'", 'users', "{ id: 'u1', name: 'Demo user', role: 'customer' }"],
  ['orders-admin.mock.ts', 'MockAdminOrder', 'customer: string\n  status: string', 'adminOrders', "{ id: 'o1', customer: 'Demo user', status: 'placed' }"],
  ['categories.mock.ts', 'MockCategory', 'name: string', 'categories', "{ id: 'c1', name: 'Demo category' }"],
  ['search.mock.ts', 'MockSuggestion', 'label: string', 'suggestions', "{ id: 's1', label: 'Demo suggestion' }"],
]

/* -------------------------------------------------------------- generators */

function typesFile(name) {
  return (
    "import type { CSSProperties, ReactNode } from 'react'\n\n" +
    'export interface ' + name + 'Props {\n' +
    '  children?: ReactNode\n' +
    '  className?: string\n' +
    '  style?: CSSProperties\n' +
    '}\n'
  )
}

function organismTypesFile(name) {
  return (
    "import type { CSSProperties, ReactNode } from 'react'\n\n" +
    'export interface ' + name + 'Props {\n' +
    '  title?: string\n' +
    '  children?: ReactNode\n' +
    '  className?: string\n' +
    '  style?: CSSProperties\n' +
    '}\n'
  )
}

function stylesFile(display) {
  return (
    '/* Tokens only. No hex, no magic numbers. */\n' +
    '.root {\n' +
    '  display: ' + display + ';\n' +
    '}\n'
  )
}

function componentFile(layer, name, purpose, tag, withTitle) {
  const props = withTitle
    ? '{ title, children, className, style }'
    : '{ children, className, style }'
  const aria = withTitle ? 'aria-label={title} ' : ''
  return (
    header(layer + ' > ' + name, purpose, 'add variants, sizes and states') +
    "import { cx } from '@/utils/ClassNames'\n" +
    "import type { " + name + 'Props } from ' + "'./" + name + ".Types'\n" +
    "import styles from './" + name + ".Styles.module.css'\n\n" +
    'export function ' + name + '(' + props + ': ' + name + 'Props) {\n' +
    '  return (\n' +
    '    <' + tag + ' ' + aria + 'className={cx(styles.root, className)} style={style}>\n' +
    '      {children}\n' +
    '    </' + tag + '>\n' +
    '  )\n' +
    '}\n'
  )
}

function componentIndex(name) {
  return (
    "export { " + name + " } from './" + name + ".Component'\n" +
    "export type { " + name + 'Props } from ' + "'./" + name + ".Types'\n"
  )
}

function buildComponents(layer, list, tag, withTitle) {
  const names = []
  for (const [name, purpose] of list) {
    const dir = 'src/components/' + layer + '/' + name + '/'
    write(dir + name + '.Types.ts', withTitle ? organismTypesFile(name) : typesFile(name))
    write(dir + name + '.Component.tsx', componentFile(layer, name, purpose, tag, withTitle))
    write(dir + name + '.Styles.module.css', stylesFile(layer === 'organisms' ? 'block' : 'inline-flex'))
    write(dir + name + '.Tests.ts', header('tests', 'unit tests for ' + name, 'enable when vitest is installed') + 'export {}\n')
    write(dir + 'index.ts', componentIndex(name))
    removeStaleStyle(dir, name)
    if (layer === 'organisms' && ORGANISM_SERVICES.includes(name)) {
      write(
        dir + name + '.Service.ts',
        header('organisms > ' + name, 'data for the ' + name + ' organism', 'call the domain service from here') +
          'export function load' + name + '(): Promise<unknown[]> {\n' +
          '  return Promise.resolve([])\n' +
          '}\n',
      )
    }
    names.push(name)
  }
  write(
    'src/components/' + layer + '/index.ts',
    names.map((n) => "export * from './" + n + "'").join('\n') + '\n',
  )
  return names
}

function buildTemplates() {
  const names = []
  for (const [name, purpose] of TEMPLATES) {
    const dir = 'src/components/templates/' + name + '/'
    write(
      dir + name + '.Types.ts',
      "import type { ReactNode } from 'react'\n\nexport interface " + name + 'Props {\n  children?: ReactNode\n}\n',
    )
    write(
      dir + name + '.Component.tsx',
      header('templates > ' + name, purpose, 'compose organisms or add the real behaviour') +
        "import type { " + name + 'Props } from ' + "'./" + name + ".Types'\n" +
        "import styles from './" + name + ".Styles.module.css'\n\n" +
        'export function ' + name + '({ children }: ' + name + 'Props) {\n' +
        '  return <div className={styles.root}>{children}</div>\n' +
        '}\n',
    )
    write(dir + name + '.Styles.module.css', stylesFile('block'))
    write(dir + name + '.Tests.ts', header('tests', 'unit tests for ' + name, 'enable when vitest is installed') + 'export {}\n')
    removeStaleStyle(dir, name)
    write(
      dir + 'index.ts',
      "export { " + name + " } from './" + name + ".Component'\n" +
        "export type { " + name + 'Props } from ' + "'./" + name + ".Types'\n",
    )
    names.push(name)
  }
  write(
    'src/components/templates/index.ts',
    names.map((n) => "export * from './" + n + "'").join('\n') + '\n',
  )
}

function buildPages() {
  const byArea = new Map()

  for (const [path, name, layout, keepsState, purpose] of PAGES) {
    const dir = 'src/components/pages/' + path + '/'
    write(
      dir + name + '.Types.ts',
      "export type PageStatus = 'idle' | 'loading' | 'ready' | 'error'\n\n" +
        'export interface ' + name + 'State {\n' +
        '  status: PageStatus\n' +
        '  error?: string\n' +
        '}\n',
    )
    write(dir + name + '.Styles.module.css', stylesFile('block'))
    write(dir + name + '.Tests.ts', header('tests', 'unit tests for ' + name, 'enable when vitest is installed') + 'export {}\n')
    removeStaleStyle(dir, name)
    write(
      dir + name + '.Layout.tsx',
      header('pages > ' + path, purpose, 'compose organisms and wire data') +
        "import { " + layout + " } from '@/components/templates'\n" +
        "import styles from './" + name + ".Styles.module.css'\n\n" +
        'export function ' + name + '() {\n' +
        '  return (\n' +
        '    <' + layout + '>\n' +
        '      <div className={styles.root}>{/* TODO: page content */}</div>\n' +
        '    </' + layout + '>\n' +
        '  )\n' +
        '}\n',
    )
    write(
      dir + name + '.Services.ts',
      header('pages > ' + path, 'page level data for ' + purpose, 'call the domain service here') +
        'export function load' + name + '(): Promise<unknown[]> {\n' +
        '  return Promise.resolve([])\n' +
        '}\n',
    )
    if (keepsState) {
      write(
        dir + name + '.Slice.ts',
        header('pages > ' + path, 'state for ' + purpose, 'enable when @reduxjs/toolkit is installed') + 'export {}\n',
      )
      write(
        dir + name + '.Saga.ts',
        header('pages > ' + path, 'side effects for ' + purpose, 'enable when redux-saga is installed') + 'export {}\n',
      )
    }
    write(
      dir + 'Parts/index.ts',
      '/**\n * Parts used only by ' + name + '.\n * A part needed by two pages moves to components/organisms.\n */\nexport {}\n',
    )
    write(dir + 'index.ts', "export { " + name + " } from './" + name + ".Layout'\n")
  }

  for (const path of PAGES_PLANNED) {
    write(
      'src/components/pages/' + path + '/index.ts',
      '/**\n * Planned page: ' + path + '.\n * Not scaffolded yet. See docs/11-roadmap.md.\n */\nexport {}\n',
    )
  }

  // Area barrels. Deep paths keep duplicate page names apart.
  for (const area of ['customer', 'admin', 'seller', 'public']) {
    byArea.set(area, [])
  }
  for (const [path, name] of PAGES) {
    const area = path.split('/')[0]
    byArea.get(area)?.push([name, path.slice(area.length + 1)])
  }
  for (const [area, entries] of byArea) {
    if (entries.length === 0) continue
    write(
      'src/components/pages/' + area + '/index.ts',
      entries.map(([n, rel]) => "export { " + n + " } from './" + rel + "'").join('\n') + '\n',
    )
  }
  return Array.from(byArea.keys())
}

function buildServices() {
  const rows = []

  for (const [folder, type, method, shape] of SERVICES) {
    const dir = 'src/services/' + folder + '/'
    const pageType = type + 'Page'
    write(
      dir + folder + '.types.ts',
      'export interface ' + type + ' {\n  id: string\n}\n' +
        (shape === 'page'
          ? '\nexport interface ' + pageType + ' {\n  items: ' + type + '[]\n  totalCount: number\n}\n'
          : ''),
    )
    const returns = shape === 'page' ? pageType : shape === 'list' ? type + '[]' : type + ' | null'
    const value = shape === 'page' ? '{ items: [], totalCount: 0 }' : shape === 'list' ? '[]' : 'null'
    write(
      dir + folder + '.service.ts',
      "import type { " + (shape === 'page' ? pageType : type) + " } from './" + folder + ".types'\n\n" +
        '/**\n * TODO: replace the stub with the real call.\n * Only services call http or socket. Pages never do.\n */\n' +
        'export function ' + method + '(): ' + returns + ' {\n' +
        '  return ' + value + '\n' +
        '}\n',
    )
    write(
      dir + 'index.ts',
      "export * from './" + folder + ".service'\n" +
        "export type * from './" + folder + ".types'\n",
    )
    rows.push([folder, method, 'stub'])
  }

  // http: the only place allowed to know about the network.
  write(
    'src/services/http/http.config.ts',
    'export const httpConfig = {\n' +
      '  baseUrl: import.meta.env.VITE_API_URL ?? \'\',\n' +
      '  timeoutMs: 10_000,\n' +
      '}\n',
  )
  write(
    'src/services/http/http.service.ts',
    "import { httpConfig } from './http.config'\n\n" +
      'export class HttpError extends Error {\n' +
      '  status: number\n\n' +
      '  constructor(status: number, message: string) {\n' +
      '    super(message)\n' +
      '    this.name = \'HttpError\'\n' +
      '    this.status = status\n' +
      '  }\n' +
      '}\n\n' +
      '/**\n * TODO: add auth header, retry and refresh.\n * Every request in the app goes through this function.\n */\n' +
      'export async function request<T>(path: string, init?: RequestInit): Promise<T> {\n' +
      '  const response = await fetch(httpConfig.baseUrl + path, init)\n' +
      '  if (!response.ok) {\n' +
      '    throw new HttpError(response.status, \'Request failed: \' + response.status)\n' +
      '  }\n' +
      '  return (await response.json()) as T\n' +
      '}\n',
  )
  write(
    'src/services/http/index.ts',
    "export { HttpError, request } from './http.service'\n" +
      "export { httpConfig } from './http.config'\n",
  )

  // socket: placeholder until a realtime feature needs it.
  write(
    'src/services/socket/socket.service.ts',
    "export type SocketStatus = 'closed' | 'connecting' | 'open'\n\n" +
      '/**\n * TODO: wire a socket client when a realtime feature lands.\n * Pages never open a socket directly.\n */\n' +
      'export function getSocketStatus(): SocketStatus {\n' +
      '  return \'closed\'\n' +
      '}\n',
  )
  write('src/services/socket/index.ts', "export { getSocketStatus } from './socket.service'\nexport type { SocketStatus } from './socket.service'\n")

  // storage: the only place allowed to touch localStorage.
  write(
    'src/services/storage/storage.service.ts',
    '/**\n * The only module allowed to touch localStorage.\n */\n' +
      'export function readStorage(key: string): string | null {\n' +
      '  if (typeof localStorage === \'undefined\') return null\n' +
      '  return localStorage.getItem(key)\n' +
      '}\n\n' +
      'export function writeStorage(key: string, value: string): void {\n' +
      '  if (typeof localStorage === \'undefined\') return\n' +
      '  localStorage.setItem(key, value)\n' +
      '}\n',
  )
  write('src/services/storage/index.ts', "export { readStorage, writeStorage } from './storage.service'\n")

  // session: who is logged in and what they may do.
  write(
    'src/services/session/session.service.ts',
    '/**\n * TODO: store the token from the auth service here.\n */\n' +
      'export interface SessionInfo {\n  userId: string | null\n  token: string | null\n}\n\n' +
      'export function readSession(): SessionInfo {\n  return { userId: null, token: null }\n}\n\n' +
      'export function clearSession(): void {\n  // TODO: remove the stored token\n}\n',
  )
  write('src/services/session/index.ts', "export { clearSession, readSession } from './session.service'\nexport type { SessionInfo } from './session.service'\n")

  write('src/services/index.ts', "export { HttpError, request } from './http'\n")

  rows.push(['http', 'request', 'ready'])
  rows.push(['socket', 'getSocketStatus', 'stub'])
  rows.push(['storage', 'readStorage, writeStorage', 'ready'])
  rows.push(['session', 'readSession, clearSession', 'stub'])
  return rows
}

function buildHooks() {
  const names = []
  for (const [name, params, returned] of HOOKS) {
    write(
      'src/hooks/' + name + '/' + name + '.ts',
      '/**\n * TODO: real implementation.\n * A hook never renders and never calls http directly.\n */\n' +
        'export function ' + name + '(' + params + ') {\n' +
        '  return ' + returned + '\n' +
        '}\n',
    )
    write('src/hooks/' + name + '/index.ts', "export { " + name + " } from './" + name + "'\n")
    names.push(name)
  }
  write('src/hooks/index.ts', names.map((n) => "export { " + n + " } from './" + n + "'").join('\n') + '\n')
}

function buildUtils() {
  const names = []
  for (const [folder, fn, params, body] of UTILS) {
    write(
      'src/utils/' + folder + '/' + folder + '.Utils.ts',
      '/**\n * Pure function. No side effects, no network, no DOM.\n */\n' +
        'export function ' + fn + '(' + params + ') {\n' +
        '  return ' + body + '\n' +
        '}\n',
    )
    write('src/utils/' + folder + '/index.ts', "export { " + fn + " } from './" + folder + ".Utils'\n")
    names.push([folder, fn])
  }
  write(
    'src/utils/ClassNames/ClassNames.Utils.ts',
    '/**\n * Joins class names and drops falsy values.\n */\n' +
      'export function cx(...values: Array<string | false | null | undefined>): string {\n' +
      "  return values.filter(Boolean).join(' ')\n" +
      '}\n',
  )
  write('src/utils/ClassNames/index.ts', "export { cx } from './ClassNames.Utils'\n")
  names.push(['ClassNames', 'cx'])
  write('src/utils/index.ts', names.map(([f, fn]) => "export { " + fn + " } from './" + f + "'").join('\n') + '\n')
}

function buildContexts() {
  const names = []
  for (const [name, valueType, initial] of CONTEXTS) {
    const dir = 'src/context/' + name + '/'
    write(
      dir + name + '.Types.ts',
      'export interface ' + name + 'ContextValue ' + valueType + '\n',
    )
    write(
      dir + name + '.Context.tsx',
      header('context > ' + name, 'app wide ' + name.toLowerCase() + ' value', 'add setter and persistence') +
        "import { createContext, useContext, useState, type ReactNode } from 'react'\n" +
        "import type { " + name + 'ContextValue } from ' + "'./" + name + ".Types'\n\n" +
        'const ' + name + 'Context = createContext<' + name + 'ContextValue | null>(null)\n\n' +
        'export function ' + name + 'Provider({ children }: { children: ReactNode }) {\n' +
        '  const [value] = useState<' + name + 'ContextValue>(' + initial + ')\n' +
        '  return <' + name + 'Context value={value}>{children}</' + name + 'Context>\n' +
        '}\n\n' +
        '// A context module exports a provider and its hook on purpose.\n' +
        '// oxlint-disable-next-line react/only-export-components\n' +
        'export function use' + name + '(): ' + name + 'ContextValue {\n' +
        '  const value = useContext(' + name + 'Context)\n' +
        '  if (!value) throw new Error(\'use' + name + ' must be used inside ' + name + 'Provider\')\n' +
        '  return value\n' +
        '}\n',
    )
    write(
      dir + 'index.ts',
      "export { " + name + "Provider, use" + name + " } from './" + name + ".Context'\n" +
        "export type { " + name + 'ContextValue } from ' + "'./" + name + ".Types'\n",
    )
    names.push(name)
  }
  write('src/context/index.ts', names.map((n) => "export { " + n + "Provider, use" + n + " } from './" + n + "'").join('\n') + '\n')
}

function buildMocks() {
  const names = []
  for (const [file, type, fields, constName, row] of MOCKS) {
    write(
      'src/mocks/' + file,
      'export interface ' + type + ' {\n  id: string\n  ' + fields + '\n}\n\n' +
        'export const ' + constName + ': ' + type + '[] = [\n  ' + row + ',\n]\n',
    )
    names.push(file)
  }
  write('src/mocks/index.ts', '/**\n * Mocks are the first data source. Swap them for services last.\n */\nexport {}\n')
  return names
}

function buildStyles() {
  write(
    'src/styles/tokens/colors.ts',
    'export const colors = {\n' +
      "  brand: '#2563eb',\n" +
      "  brandStrong: '#1d4ed8',\n" +
      "  success: '#15803d',\n" +
      "  warning: '#b45309',\n" +
      "  danger: '#b91c1c',\n" +
      "  ink: '#0f172a',\n" +
      "  inkMuted: '#475569',\n" +
      "  line: '#e2e8f0',\n" +
      "  surface: '#ffffff',\n" +
      "  surfaceAlt: '#f8fafc',\n" +
      '} as const\n',
  )
  write(
    'src/styles/tokens/theme.ts',
    "import { colors } from './colors'\n\n" +
      '/**\n * Theme values are written to CSS variables in globals.css.\n * Components read var names, never raw hex.\n */\n' +
      'export const theme = {\n' +
      '  light: {\n' +
      '    text: colors.ink,\n' +
      '    textMuted: colors.inkMuted,\n' +
      '    background: colors.surface,\n' +
      '    backgroundAlt: colors.surfaceAlt,\n' +
      '    border: colors.line,\n' +
      '    brand: colors.brand,\n' +
      '  },\n' +
      '  dark: {\n' +
      "    text: '#f8fafc',\n" +
      "    textMuted: '#cbd5e1',\n" +
      "    background: '#0f172a',\n" +
      "    backgroundAlt: '#1e293b',\n" +
      "    border: '#334155',\n" +
      '    brand: colors.brandStrong,\n' +
      '  },\n' +
      '} as const\n',
  )
  write(
    'src/styles/tokens/spacing.ts',
    'export const spacing = {\n  0: 0,\n  1: 4,\n  2: 8,\n  3: 12,\n  4: 16,\n  5: 24,\n  6: 32,\n  7: 40,\n  8: 48,\n} as const\n',
  )
  write(
    'src/styles/tokens/typography.ts',
    'export const typography = {\n' +
      "  family: { body: 'system-ui, sans-serif', heading: 'system-ui, sans-serif', mono: 'ui-monospace, monospace' },\n" +
      '  size: { xs: 12, sm: 14, md: 16, lg: 20, xl: 24, xxl: 32 },\n' +
      '  weight: { regular: 400, medium: 500, bold: 700 },\n' +
      '  lineHeight: { tight: 1.2, normal: 1.5, loose: 1.7 },\n' +
      '} as const\n',
  )
  write(
    'src/styles/tokens/radius.ts',
    'export const radius = { none: 0, sm: 4, md: 8, lg: 12, pill: 999 } as const\n',
  )
  write(
    'src/styles/tokens/shadow.ts',
    'export const shadow = {\n' +
      "  none: 'none',\n" +
      "  sm: '0 1px 2px rgba(15, 23, 42, 0.08)',\n" +
      "  md: '0 4px 12px rgba(15, 23, 42, 0.12)',\n" +
      "  lg: '0 12px 32px rgba(15, 23, 42, 0.16)',\n" +
      '} as const\n',
  )
  write(
    'src/styles/tokens/breakpoints.ts',
    'export const breakpoints = { mobile: 640, tablet: 1024, desktop: 1280 } as const\n',
  )
  write(
    'src/styles/tokens/zIndex.ts',
    'export const zIndex = { base: 0, sticky: 10, drawer: 40, modal: 50, toast: 60 } as const\n',
  )
  write(
    'src/styles/tokens/index.ts',
    "export { breakpoints } from './breakpoints'\n" +
      "export { colors } from './colors'\n" +
      "export { radius } from './radius'\n" +
      "export { shadow } from './shadow'\n" +
      "export { spacing } from './spacing'\n" +
      "export { theme } from './theme'\n" +
      "export { typography } from './typography'\n" +
      "export { zIndex } from './zIndex'\n",
  )
  write(
    'src/styles/mixins.ts',
    '/**\n * CSS snippets for stylesheets. Style objects use tokens directly.\n */\n' +
      'export const media = {\n' +
      "  mobile: '@media (max-width: 640px)',\n" +
      "  tablet: '@media (max-width: 1024px)',\n" +
      '} as const\n\n' +
      'export const focusRing = {\n' +
      "  outline: '2px solid currentColor',\n" +
      '  outlineOffset: 2,\n' +
      '} as const\n',
  )
  write(
    'src/styles/globals.css',
    ':root {\n' +
      '  --color-text: #0f172a;\n' +
      '  --color-text-muted: #475569;\n' +
      '  --color-background: #ffffff;\n' +
      '  --color-background-alt: #f8fafc;\n' +
      '  --color-border: #e2e8f0;\n' +
      '  --color-brand: #2563eb;\n' +
      '  --space-1: 4px;\n' +
      '  --space-2: 8px;\n' +
      '  --space-3: 12px;\n' +
      '  --space-4: 16px;\n' +
      '  --radius-md: 8px;\n' +
      '}\n\n' +
      '[data-theme="dark"] {\n' +
      '  --color-text: #f8fafc;\n' +
      '  --color-text-muted: #cbd5e1;\n' +
      '  --color-background: #0f172a;\n' +
      '  --color-background-alt: #1e293b;\n' +
      '  --color-border: #334155;\n' +
      '  --color-brand: #1d4ed8;\n' +
      '}\n\n' +
      'body {\n' +
      '  margin: 0;\n' +
      '  font-family: system-ui, sans-serif;\n' +
      '  color: var(--color-text);\n' +
      '  background: var(--color-background);\n' +
      '}\n\n' +
      '*, *::before, *::after {\n  box-sizing: border-box;\n}\n\n' +
      '*:focus-visible {\n  outline: 2px solid currentColor;\n  outline-offset: 2px;\n}\n',
  )
}

function buildFoundation() {
  write(
    'src/config/env.ts',
    'export const env = {\n' +
      '  apiUrl: import.meta.env.VITE_API_URL ?? \'\',\n' +
      '  socketUrl: import.meta.env.VITE_SOCKET_URL ?? \'\',\n' +
      '  appEnv: import.meta.env.VITE_APP_ENV ?? \'local\',\n' +
      '}\n',
  )
  write(
    'src/config/app.config.ts',
    'export const appConfig = {\n' +
      "  name: 'Season 1 Shop',\n" +
      "  locale: 'en-IN',\n" +
      "  currency: 'INR',\n" +
      '  supportEmail: \'support@example.com\',\n' +
      '} as const\n',
  )
  write('src/config/index.ts', "export { appConfig } from './app.config'\nexport { env } from './env'\n")

  write(
    'src/types/api.types.ts',
    'export interface Paginated<T> {\n  items: T[]\n  totalCount: number\n}\n\n' +
      "export type RequestStatus = 'idle' | 'loading' | 'ready' | 'error'\n",
  )
  write(
    'src/types/user.types.ts',
    "export type UserRole = 'customer' | 'admin' | 'seller'\n\n" +
      'export interface UserSummary {\n  id: string\n  name: string\n  role: UserRole\n}\n',
  )
  write(
    'src/types/product.types.ts',
    'export interface ProductSummary {\n  id: string\n  name: string\n  price: number\n}\n',
  )
  write(
    'src/types/order.types.ts',
    "export type OrderStatus = 'placed' | 'packed' | 'shipped' | 'delivered' | 'cancelled'\n\n" +
      'export interface OrderSummary {\n  id: string\n  status: OrderStatus\n  total: number\n}\n',
  )
  write(
    'src/types/index.ts',
    "export type { Paginated, RequestStatus } from './api.types'\n" +
      "export type { OrderStatus, OrderSummary } from './order.types'\n" +
      "export type { ProductSummary } from './product.types'\n" +
      "export type { UserRole, UserSummary } from './user.types'\n",
  )

  write(
    'src/store/index.ts',
    '/**\n * Store wiring lives here.\n * TODO: enable when @reduxjs/toolkit and react-redux are installed.\n * Kept comment only so the app builds without the package.\n */\nexport {}\n',
  )
  write(
    'src/store/rootReducer.ts',
    '/**\n * Combines page slices.\n * TODO: enable when @reduxjs/toolkit is installed.\n */\nexport {}\n',
  )
  write(
    'src/store/rootSaga.ts',
    '/**\n * Runs every page saga.\n * TODO: enable when redux-saga is installed.\n */\nexport {}\n',
  )
  write(
    'src/store/types.ts',
    '/**\n * Shared store types.\n * TODO: enable when @reduxjs/toolkit is installed.\n */\nexport {}\n',
  )
  write(
    'src/store/middleware/logger.ts',
    '/**\n * Dev only logger middleware.\n * TODO: enable when @reduxjs/toolkit is installed.\n */\nexport {}\n',
  )

  write(
    'src/routes/routes.config.ts',
    "export type RouteRole = 'public' | 'customer' | 'admin' | 'seller'\n\n" +
      'export interface AppRoute {\n' +
      '  path: string\n' +
      '  role: RouteRole\n' +
      '  lazy: boolean\n' +
      '  element?: unknown\n' +
      '}\n\n' +
      '/**\n * One row per page. Add the element here once react-router is installed.\n * TODO: replace the placeholder rows with real lazy imports.\n */\n' +
      'export const appRoutes: AppRoute[] = [\n' +
      "  { path: '/', role: 'public', lazy: false },\n" +
      "  { path: '/signin', role: 'public', lazy: true },\n" +
      "  { path: '/signup', role: 'public', lazy: true },\n" +
      "  { path: '/account/profile', role: 'customer', lazy: true },\n" +
      "  { path: '/dashboard', role: 'customer', lazy: true },\n" +
      "  { path: '/cart', role: 'customer', lazy: true },\n" +
      "  { path: '/checkout', role: 'customer', lazy: true },\n" +
      "  { path: '/orders', role: 'customer', lazy: true },\n" +
      "  { path: '/admin', role: 'admin', lazy: true },\n" +
      "  { path: '/admin/products', role: 'admin', lazy: true },\n" +
      "  { path: '/admin/orders', role: 'admin', lazy: true },\n" +
      "  { path: '/seller', role: 'seller', lazy: true },\n" +
      ']\n',
  )
  write(
    'src/routes/AppRouter.tsx',
    '/**\n * Reads appRoutes and renders the match.\n * TODO: enable when react-router is installed.\n */\nexport {}\n',
  )
  write(
    'src/routes/ProtectedRoute.tsx',
    '/**\n * Sends a signed out user to /signin.\n * TODO: enable when react-router is installed.\n */\nexport {}\n',
  )
  write(
    'src/routes/RoleRoute.tsx',
    '/**\n * Blocks a role that may not open the page.\n * TODO: enable when react-router is installed.\n */\nexport {}\n',
  )
  write('src/routes/index.ts', "export { appRoutes } from './routes.config'\nexport type { AppRoute, RouteRole } from './routes.config'\n")

  write(
    'src/test/setup.ts',
    '/**\n * Test setup and shared matchers.\n * TODO: enable when vitest is installed.\n */\nexport {}\n',
  )
  write(
    'src/test/render.tsx',
    "import type { ReactElement } from 'react'\n\n" +
      '/**\n * Wraps a page with the app providers.\n * TODO: use @testing-library/react once installed.\n */\n' +
      'export function renderWithProviders(element: ReactElement) {\n  return element\n}\n',
  )
}

/* ------------------------------------------------------------------- docs */

function buildDocs() {
  const componentRows = []
  const layerRows = [
    ['atoms', ATOMS],
    ['molecules', MOLECULES],
    ['organisms', ORGANISMS],
    ['templates', TEMPLATES],
  ]
  for (const [layer, list] of layerRows) {
    for (const [name, purpose] of list) {
      componentRows.push('| ' + layer + ' | ' + name + ' | ' + purpose + ' | skeleton |')
    }
  }
  const pageRows = PAGES.map(
    ([path, name, layout, keepsState]) =>
      '| pages | ' + name + ' | ' + path + ' | ' + layout + ' | ' + (keepsState ? 'state' : 'static') + ' |',
  )

  write(
    'docs/04-components.md',
    '# Component registry\n\n' +
      'Every component is one row. A new folder without a row fails review.\n\n' +
      '## Layers\n\n' +
      '| Layer | Name | Purpose | Status |\n| --- | --- | --- | --- |\n' +
      componentRows.join('\n') + '\n\n' +
      '## Pages\n\n' +
      '| Layer | Name | Path | Layout | Data |\n| --- | --- | --- | --- | --- |\n' +
      pageRows.join('\n') + '\n\n' +
      'Planned pages live in `src/components/pages` with an `index.ts` marker only.\nSee `docs/11-roadmap.md`.\n',
  )

  const serviceRows = buildServices()
  write(
    'docs/06-services.md',
    '# Service registry\n\n' +
      'Pages never call http or socket. They call `X.Services.ts` or a domain service.\n\n' +
      '| Folder | Entry | Status |\n| --- | --- | --- |\n' +
      serviceRows.map(([folder, entry, status]) => '| ' + folder + ' | ' + entry + ' | ' + status + ' |').join('\n') +
      '\n\n`services/http` is the only module that calls fetch.\n`services/storage` is the only module that touches localStorage.\n',
  )

  write(
    'docs/11-roadmap.md',
    '# Roadmap\n\n' +
      'The skeleton is in place. Wiring order is bottom to top.\n\n' +
      '## Blocked on packages\n\n' +
      '| Need | Package | Files waiting |\n| --- | --- | --- |\n' +
      '| Store | @reduxjs/toolkit, react-redux | `src/store/*`, `*.Slice.ts` |\n' +
      '| Side effects | redux-saga | `*.Saga.ts` |\n' +
      '| Routing | react-router | `src/routes/*` |\n' +
      '| Tests | vitest, @testing-library/react | `*.Tests.ts`, `src/test/*` |\n' +
      '| Forms | react-hook-form | `AuthForm`, form pages |\n' +
      '| i18n | i18next, react-i18next | `services/i18n`, `useI18N` |\n\n' +
      '## Not scaffolded yet\n\n' +
      PAGES_PLANNED.map((p) => '- `' + p + '`').join('\n') + '\n\n' +
      '## Order to wire\n\n' +
      '1. Tokens and atoms, no data.\n' +
      '2. Molecules, then organisms with mocks.\n' +
      '3. Templates and shell layouts.\n' +
      '4. Pages, route by route, mocks first.\n' +
      '5. Services last, one domain at a time, mock removed in the same change.\n',
  )
}

/* ------------------------------------------------------------------- main */

buildComponents('atoms', ATOMS, 'span', false)
buildComponents('molecules', MOLECULES, 'div', false)
buildComponents('organisms', ORGANISMS, 'section', true)
buildTemplates()
buildPages()
buildStyles()
buildFoundation()
buildHooks()
buildUtils()
buildContexts()
buildMocks()
buildDocs()

const verb = DRY ? 'would create' : 'created'
console.log(verb + ' ' + created + ' files, skipped ' + skipped + ' existing files, removed ' + removed + ' stale style files')
