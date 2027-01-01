/**
 * Layer: atoms > Divider
 * Purpose: visual and semantic break between blocks
 * Used by: CartSummary, CheckoutPayment, SettingsPage
 * TODO: dashed and labelled vertical variants
 */

import { cx } from '@/utils/ClassNames'
import type { DividerProps } from './Divider.Types'
import styles from './Divider.Styles.module.css'

export function Divider({ orientation = 'horizontal', label, className }: DividerProps) {
  if (orientation === 'vertical') {
    return (
      <div
        role="separator"
        aria-orientation="vertical"
        className={cx(styles.vertical, className)}
      />
    )
  }

  if (label) {
    return (
      <div
        role="separator"
        aria-orientation="horizontal"
        className={cx(styles.labelled, className)}
      >
        <span className={styles.label}>{label}</span>
      </div>
    )
  }

  return (
    <div
      role="separator"
      aria-orientation="horizontal"
      className={cx(styles.horizontal, className)}
    />
  )
}
