/**
 * Layer: pages > customer/account/Signup
 * Purpose: create an account
 * Used by: TODO wire a parent when the feature lands
 * TODO: compose organisms and wire data
 */

import { AuthLayout } from '@/components/templates'
import styles from './Signup.Styles.module.css'

export function Signup() {
  return (
    <AuthLayout brand="Shopfront" tagline="Create your account">
      <div className={styles.root}>{/* TODO: page content */}</div>
    </AuthLayout>
  )
}
