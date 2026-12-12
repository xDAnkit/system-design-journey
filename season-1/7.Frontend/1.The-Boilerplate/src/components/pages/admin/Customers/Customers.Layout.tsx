/**
 * Layer: pages > admin/Customers
 * Purpose: customer list with roles
 * Used by: TODO wire a parent when the feature lands
 * TODO: compose organisms and wire data
 */

import { AdminLayout } from '@/components/templates'
import styles from './Customers.Styles.module.css'

export function Customers() {
  return (
    <AdminLayout title="Customers">
      <div className={styles.root}>{/* TODO: page content */}</div>
    </AdminLayout>
  )
}
