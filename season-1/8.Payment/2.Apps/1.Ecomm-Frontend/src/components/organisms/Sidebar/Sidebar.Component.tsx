/**
 * Layer: organisms > Sidebar
 * Purpose: section navigation for admin and seller shells
 * Used by: AdminLayout
 * TODO: collapsible groups, badge slot per link
 */

import { Text } from '@/components/atoms'
import { cx } from '@/utils/ClassNames'
import type { SidebarProps } from './Sidebar.Types'
import styles from './Sidebar.Styles.module.css'

export function Sidebar({ label, title, links, onNavigate, footer }: SidebarProps) {
  return (
    <nav aria-label={label} className={styles.root}>
      <Text as="p" size="xs" tone="muted" weight="bold">
        {title}
      </Text>

      <ul className={styles.list}>
        {links.map((link) => (
          <li key={link.href}>
            <a
              href={link.href}
              className={cx(styles.link, link.active && styles.active)}
              aria-current={link.active ? 'page' : undefined}
              onClick={(event) => {
                event.preventDefault()
                onNavigate(link.href)
              }}
            >
              {link.label}
            </a>
          </li>
        ))}
      </ul>

      {footer ? <div className={styles.footer}>{footer}</div> : null}
    </nav>
  )
}
