/**
 * Layer: atoms > ProgressBar
 * Purpose: read only progress, value clamped so bad data cannot overflow
 * Used by: OrderTracker, CheckoutPayment, UploadQueue
 * TODO: tone per state, indeterminate mode
 */

import { cx } from '@/utils/ClassNames'
import type { ProgressBarProps } from './ProgressBar.Types'
import styles from './ProgressBar.Styles.module.css'

export function ProgressBar({ value, max = 100, label, className }: ProgressBarProps) {
  const safeMax = max > 0 ? max : 100
  const clamped = Math.min(Math.max(value, 0), safeMax)
  const percent = Math.round((clamped / safeMax) * 100)

  return (
    <div
      className={cx(styles.root, className)}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={safeMax}
      aria-valuenow={clamped}
    >
      <span className={styles.fill} style={{ width: `${percent}%` }} />
    </div>
  )
}
