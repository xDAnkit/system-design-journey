/**
 * Layer: pages > customer/Orders/OrderDetails
 * Purpose: one order with items and status
 * Used by: TODO wire a parent when the feature lands
 * TODO: compose organisms and wire data
 */

import { MainLayout } from '@/components/templates'
import styles from './OrderDetails.Styles.module.css'

export function OrderDetails() {
  return (
    <MainLayout>
      <div className={styles.root}>{/* TODO: page content */}</div>
    </MainLayout>
  )
}
