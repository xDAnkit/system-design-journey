/**
 * Layer: atoms > Button
 * Purpose: single click action, one visual weight per variant
 * Used by: AuthForm, CartSummary, CheckoutPayment
 * TODO: icon slot, async pending state
 */

import { cx } from '@/utils/ClassNames'
import type { ButtonProps } from './Button.Types'
import styles from './Button.Styles.module.css'

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  type = 'button',
  disabled = false,
  loading = false,
  fullWidth = false,
  ariaLabel,
  onClick,
  className,
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cx(styles.root, styles[variant], styles[size], fullWidth && styles.fullWidth, className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      aria-label={ariaLabel}
      onClick={onClick}
    >
      {loading ? <span className={styles.spinner} aria-hidden="true" /> : children}
    </button>
  )
}
