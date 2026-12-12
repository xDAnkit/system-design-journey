/**
 * Layer: templates > MainLayout
 * Purpose: public and customer shell with header, main and footer slots
 * Used by: Home, Catalog, Cart, Checkout, Orders pages
 * TODO: skip link, scroll reset on route change
 */

import type { MainLayoutProps } from './MainLayout.Types'
import styles from './MainLayout.Styles.module.css'

export function MainLayout({ header, footer, children }: MainLayoutProps) {
  return (
    <div className={styles.root}>
      {header}
      <main className={styles.main}>{children}</main>
      {footer}
    </div>
  )
}
