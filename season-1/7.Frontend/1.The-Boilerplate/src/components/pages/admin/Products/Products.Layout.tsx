/**
 * Layer: pages > admin/Products
 * Purpose: catalog list with actions
 * Used by: TODO wire a parent when the feature lands
 * TODO: compose organisms and wire data
 */

import { AdminLayout } from '@/components/templates'
import styles from './Products.Styles.module.css'

export function Products() {
  return (
    <AdminLayout title="Products">
      <div className={styles.root}>{/* TODO: page content */}</div>
    </AdminLayout>
  )
}
