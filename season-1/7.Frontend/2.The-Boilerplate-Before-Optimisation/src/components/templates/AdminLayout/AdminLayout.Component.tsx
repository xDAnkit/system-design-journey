/**
 * Layer: templates > AdminLayout
 * Purpose: shell with a fixed sidebar, page title and action slot
 * Used by: admin and seller pages
 * TODO: collapse sidebar under 900px, breadcrumb slot
 */

import { Heading, Text } from '@/components/atoms'
import type { AdminLayoutProps } from './AdminLayout.Types'
import styles from './AdminLayout.Styles.module.css'

export function AdminLayout({ title, subtitle, sidebar, actions, children }: AdminLayoutProps) {
  return (
    <div className={styles.root}>
      {sidebar ? <aside className={styles.aside}>{sidebar}</aside> : null}

      <div className={styles.body}>
        <header className={styles.head}>
          <div className={styles.titles}>
            <Heading level={1} size="lg">
              {title}
            </Heading>
            {subtitle ? (
              <Text size="sm" tone="muted">
                {subtitle}
              </Text>
            ) : null}
          </div>
          {actions ? <div className={styles.actions}>{actions}</div> : null}
        </header>

        <main className={styles.main}>{children}</main>
      </div>
    </div>
  )
}
