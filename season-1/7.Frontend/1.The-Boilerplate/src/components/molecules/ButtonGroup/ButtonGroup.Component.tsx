/**
 * Layer: molecules > ButtonGroup
 * Purpose: related actions in one row, spacing owned by the group
 * Used by: ProductSummary, CartSummary, AdminOrderDetail
 * TODO: attached variant with shared borders, overflow menu
 */

import { cx } from '@/utils/ClassNames'
import type { ButtonGroupProps } from './ButtonGroup.Types'
import styles from './ButtonGroup.Styles.module.css'

export function ButtonGroup({ label, children, className }: ButtonGroupProps) {
  return (
    <div role="group" aria-label={label} className={cx(styles.root, className)}>
      {children}
    </div>
  )
}
