/**
 * Layer: atoms > Spinner
 * Purpose: loading indicator, announced only when a label is passed
 * Used by: Button, ProductGrid, CheckoutPayment
 * TODO: overlay variant for full sections
 */

import { cx } from '@/utils/ClassNames'
import type { SpinnerProps } from './Spinner.Types'
import styles from './Spinner.Styles.module.css'

export function Spinner({ size = 'md', label, className }: SpinnerProps) {
  return (
    <span
      className={cx(styles.root, styles[size], className)}
      role={label ? 'status' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <span className={styles.circle} />
    </span>
  )
}
