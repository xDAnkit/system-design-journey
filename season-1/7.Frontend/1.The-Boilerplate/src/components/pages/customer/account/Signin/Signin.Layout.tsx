/**
 * Layer: pages > customer/account/Signin
 * Purpose: sign in form
 * Used by: TODO wire a parent when the feature lands
 * TODO: compose organisms and wire data
 */

import { AuthLayout } from '@/components/templates'
import styles from './Signin.Styles.module.css'

export function Signin() {
  return (
    <AuthLayout brand="Shopfront" tagline="Sign in to continue shopping">
      <div className={styles.root}>{/* TODO: page content */}</div>
    </AuthLayout>
  )
}
