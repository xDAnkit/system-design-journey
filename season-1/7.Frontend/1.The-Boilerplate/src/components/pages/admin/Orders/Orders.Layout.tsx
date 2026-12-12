/**
 * Layer: pages > admin/Orders
 * Purpose: all orders with status control
 * Used by: TODO wire a parent when the feature lands
 * TODO: compose organisms and wire data
 */

import { AdminLayout } from '@/components/templates'
import styles from './Orders.Styles.module.css'

export function Orders() {
  return (
    <AdminLayout title="Orders">
      <div className={styles.root}>{/* TODO: page content */}</div>
    </AdminLayout>
  )
}
