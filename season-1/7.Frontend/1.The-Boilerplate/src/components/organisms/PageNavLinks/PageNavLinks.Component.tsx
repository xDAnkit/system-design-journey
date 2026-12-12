/**
 * Layer: organisms > PageNavLinks
 * Purpose: page level links, one row under the header
 * Used by: Header children slot, Footer
 * TODO: dropdown groups for large catalogs
 */

import { cx } from '@/utils/ClassNames'
import type { PageNavLinksProps } from './PageNavLinks.Types'
import styles from './PageNavLinks.Styles.module.css'

export function PageNavLinks({ label, items, onNavigate }: PageNavLinksProps) {
  return (
    <nav aria-label={label}>
      <ul className={styles.list}>
        {items.map((item) => (
          <li key={item.href}>
            <a
              href={item.href}
              className={cx(styles.link, item.active && styles.active)}
              aria-current={item.active ? 'page' : undefined}
              onClick={(event) => {
                event.preventDefault()
                onNavigate(item.href)
              }}
            >
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
