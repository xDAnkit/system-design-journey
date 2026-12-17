/**
 * Layer: molecules > Menu
 * Purpose: vertical list of links or actions
 * Used by: FooterLinkList, AdminSidebar, AccountMenu
 * TODO: groups with headings, divider rows
 */

import { Link } from '@/components/atoms'
import { cx } from '@/utils/ClassNames'
import type { MenuProps } from './Menu.Types'
import styles from './Menu.Styles.module.css'

export function Menu({ items, label, className }: MenuProps) {
  return (
    <nav aria-label={label} className={cx(styles.root, className)}>
      <ul className={styles.list}>
        {items.map((item) => (
          <li key={item.label} className={styles.item}>
            {item.href ? (
              <Link href={item.href} tone="muted">
                {item.label}
              </Link>
            ) : (
              <button
                type="button"
                className={styles.action}
                disabled={item.disabled}
                onClick={item.onSelect}
              >
                {item.label}
              </button>
            )}
          </li>
        ))}
      </ul>
    </nav>
  )
}
