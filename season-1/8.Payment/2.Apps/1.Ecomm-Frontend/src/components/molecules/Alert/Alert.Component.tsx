/**
 * Layer: molecules > Alert
 * Purpose: inline message tied to the page content, stays until resolved
 * Used by: CheckoutPayment, AuthForm, AdminOrdersPage
 * TODO: action slot, dismiss button
 */

import { cx } from '@/utils/ClassNames'
import type { AlertProps } from './Alert.Types'
import styles from './Alert.Styles.module.css'

export function Alert({ title, children, tone = 'info', className }: AlertProps) {
  const urgent = tone === 'danger' || tone === 'warning'

  return (
    <div className={cx(styles.root, styles[tone], className)} role={urgent ? 'alert' : 'status'}>
      <p className={styles.title}>{title}</p>
      {children ? <div className={styles.body}>{children}</div> : null}
    </div>
  )
}
