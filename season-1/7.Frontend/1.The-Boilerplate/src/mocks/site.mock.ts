/**
 * Site chrome copy shared by every page shell.
 * Keeping it here means a page never repeats the footer by hand.
 */

export interface FooterLink {
  label: string
  href: string
}

export interface FooterColumnCopy {
  id: string
  title: string
  items: FooterLink[]
}

export const brandName = 'Shopfront'

export const brandTagline = 'Everyday things, well made.'

export const footerLegal = 'Demo storefront for the Season 1 frontend. No real orders are placed.'

export const footerColumns: FooterColumnCopy[] = [
  {
    id: 'shop',
    title: 'Shop',
    items: [
      { label: 'Home', href: '/home' },
      { label: 'Catalog', href: '/catalog' },
      { label: 'Cart', href: '/cart' },
    ],
  },
  {
    id: 'account',
    title: 'Account',
    items: [
      { label: 'Checkout', href: '/checkout' },
      { label: 'Sign in', href: '/signin' },
      { label: 'Orders', href: '/orders' },
    ],
  },
  {
    id: 'team',
    title: 'Team',
    items: [
      { label: 'Admin dashboard', href: '/admin' },
      { label: 'Seller centre', href: '/seller' },
    ],
  },
]

export const navLinks: FooterLink[] = [
  { label: 'Home', href: '/home' },
  { label: 'Catalog', href: '/catalog' },
  { label: 'Cart', href: '/cart' },
  { label: 'Checkout', href: '/checkout' },
  { label: 'Admin', href: '/admin' },
]
