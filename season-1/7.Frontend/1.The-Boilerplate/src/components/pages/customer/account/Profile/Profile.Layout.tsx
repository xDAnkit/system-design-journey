/**
 * Layer: pages > customer/account/Profile
 * Purpose: read and edit the profile
 * Used by: TODO wire a parent when the feature lands
 * TODO: compose organisms and wire data
 */

import { MainLayout } from '@/components/templates'
import styles from './Profile.Styles.module.css'

export function Profile() {
  return (
    <MainLayout>
      <div className={styles.root}>{/* TODO: page content */}</div>
    </MainLayout>
  )
}
