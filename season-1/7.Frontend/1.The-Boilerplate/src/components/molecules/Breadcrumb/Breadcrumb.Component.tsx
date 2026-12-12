/**
 * Layer: molecules > Breadcrumb
 * Purpose: path back to parent pages, last item marked as current
 * Used by: ProductDetail, CategoryPage, AdminOrderDetail
 * TODO: collapse long paths, swap Link for a router link
 */

import { Link } from '@/components/atoms'
import { cx } from '@/utils/ClassNames'
import type { BreadcrumbProps } from './Breadcrumb.Types'
import styles from './Breadcrumb.Styles.module.css'

export function Breadcrumb({ items, label, className }: BreadcrumbProps) {
  return (
    <nav aria-label={label} className={cx(styles.root, className)}>
      <ol className={styles.list}>
        {items.map((item, index) => {
          const isLast = index === items.length - 1

          return (
            <li key={item.href ?? item.label} className={styles.item}>
              {index > 0 ? (
                <span className={styles.separator} aria-hidden="true">
                  /
                </span>
              ) : null}
              {item.href && !isLast ? (
                <Link href={item.href} tone="muted">
                  {item.label}
                </Link>
              ) : (
                <span className={styles.current} aria-current={isLast ? 'page' : undefined}>
                  {item.label}
                </span>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
