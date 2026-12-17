/**
 * Layer: molecules > Toast
 * Purpose: one short lived message, the queue lives outside this component
 * Used by: ToastHost, CartSummary, AdminProductForm
 * TODO: auto dismiss timer, stacked host
 */

import { cx } from '@/utils/ClassNames'
import type { ToastProps } from './Toast.Types'
import styles from './Toast.Styles.module.css'

export function Toast({ message, tone = 'info', dismissLabel, onDismiss, className }: ToastProps) {
  return (
    <div
      className={cx(styles.root, styles[tone], className)}
      role={tone === 'danger' ? 'alert' : 'status'}
    >
      <span className={styles.message}>{message}</span>
      {onDismiss ? (
        <button type="button" className={styles.dismiss} aria-label={dismissLabel} onClick={onDismiss}>
          <span aria-hidden="true">×</span>
        </button>
      ) : null}
    </div>
  )
}
