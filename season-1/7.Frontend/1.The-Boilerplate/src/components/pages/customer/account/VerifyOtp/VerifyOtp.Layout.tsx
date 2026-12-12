/**
 * Layer: pages > customer/account/VerifyOtp
 * Purpose: enter the one time code
 * Used by: TODO wire a parent when the feature lands
 * TODO: compose organisms and wire data
 */

import { AuthLayout } from '@/components/templates'
import styles from './VerifyOtp.Styles.module.css'

export function VerifyOtp() {
  return (
    <AuthLayout brand="Shopfront" tagline="Verify the code we sent">
      <div className={styles.root}>{/* TODO: page content */}</div>
    </AuthLayout>
  )
}
