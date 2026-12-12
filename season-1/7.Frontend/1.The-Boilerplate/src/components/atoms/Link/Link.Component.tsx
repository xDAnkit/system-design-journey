/**
 * Layer: atoms > Link
 * Purpose: plain anchor, safe rel for external targets
 * Used by: Breadcrumbs, ProductMeta, FooterLinkList
 * TODO: swap to a router link once react-router lands
 */

import { cx } from '@/utils/ClassNames'
import type { LinkProps } from './Link.Types'
import styles from './Link.Styles.module.css'

export function Link({ href, children, external = false, tone = 'default', className }: LinkProps) {
  return (
    <a
      className={cx(styles.root, styles[tone], className)}
      href={href}
      target={external ? '_blank' : undefined}
      rel={external ? 'noreferrer noopener' : undefined}
    >
      {children}
    </a>
  )
}
