/**
 * Layer: atoms > Link
 * Purpose: router link for internal targets, plain anchor for external ones
 * Used by: Breadcrumbs, ProductMeta, FooterLinkList
 */

import { Link as RouterLink } from 'react-router'
import { cx } from '@/utils/ClassNames'
import type { LinkProps } from './Link.Types'
import styles from './Link.Styles.module.css'

export function Link({ href, children, external = false, tone = 'default', className }: LinkProps) {
  if (external) {
    return (
      <a
        className={cx(styles.root, styles[tone], className)}
        href={href}
        target="_blank"
        rel="noreferrer noopener"
      >
        {children}
      </a>
    )
  }

  return (
    <RouterLink className={cx(styles.root, styles[tone], className)} to={href}>
      {children}
    </RouterLink>
  )
}
