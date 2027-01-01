/**
 * Layer: atoms > Badge
 * Purpose: short status label next to a value
 * Used by: ProductCard, OrderCard, DataTable
 * TODO: removable badge, count badge
 */

import { cx } from '@/utils/ClassNames'
import type { BadgeProps } from './Badge.Types'
import styles from './Badge.Styles.module.css'

export function Badge({ children, tone = 'neutral', className }: BadgeProps) {
  return <span className={cx(styles.root, styles[tone], className)}>{children}</span>
}
