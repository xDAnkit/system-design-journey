/**
 * Layer: pages > seller/Dashboard
 * Purpose: seller home with payouts
 * Used by: TODO wire a parent when the feature lands
 * TODO: compose organisms and wire data
 */

import { MainLayout } from '@/components/templates'
import styles from './Dashboard.Styles.module.css'

export function Dashboard() {
  return (
    <MainLayout>
      <div className={styles.root}>{/* TODO: page content */}</div>
    </MainLayout>
  )
}
