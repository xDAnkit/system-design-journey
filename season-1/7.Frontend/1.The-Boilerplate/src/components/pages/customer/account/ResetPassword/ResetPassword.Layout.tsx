/**
 * Layer: pages > customer/account/ResetPassword
 * Purpose: request a reset link
 * Used by: TODO wire a parent when the feature lands
 * TODO: compose organisms and wire data
 */

import { AuthLayout } from '@/components/templates'
import styles from './ResetPassword.Styles.module.css'

export function ResetPassword() {
  return (
    <AuthLayout brand="Shopfront" tagline="Reset your password">
      <div className={styles.root}>{/* TODO: page content */}</div>
    </AuthLayout>
  )
}
