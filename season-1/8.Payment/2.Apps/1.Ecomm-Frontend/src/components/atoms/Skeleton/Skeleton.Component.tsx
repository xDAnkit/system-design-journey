/**
 * Layer: atoms > Skeleton
 * Purpose: placeholder shape while data loads, hidden from screen readers
 * Used by: ProductGrid, OrderList, DataTable
 * TODO: text lines variant, reduced motion fallback check
 */

import { cx } from '@/utils/ClassNames'
import type { SkeletonProps } from './Skeleton.Types'
import styles from './Skeleton.Styles.module.css'

export function Skeleton({
  width = '100%',
  height = 'var(--space-4)',
  rounded = false,
  className,
}: SkeletonProps) {
  return (
    <span
      className={cx(styles.root, rounded && styles.rounded, className)}
      style={{ width, height }}
      aria-hidden="true"
    />
  )
}
