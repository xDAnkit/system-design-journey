/**
 * Layer: atoms > Tooltip
 * Purpose: short hint on hover and keyboard focus, CSS only
 * Used by: IconButton, OrderTracker, AdminTableHead
 * TODO: flip when near the viewport edge, touch support
 */

import { useId } from 'react'
import { cx } from '@/utils/ClassNames'
import type { TooltipProps } from './Tooltip.Types'
import styles from './Tooltip.Styles.module.css'

export function Tooltip({ label, children, className }: TooltipProps) {
  const id = useId()

  return (
    <span className={cx(styles.root, className)} aria-describedby={id}>
      {children}
      <span className={styles.bubble} role="tooltip" id={id}>
        {label}
      </span>
    </span>
  )
}
