/**
 * Layer: pages > customer/Orders/OrderList
 * Purpose: all orders of the customer
 * Used by: TODO wire a parent when the feature lands
 * TODO: compose organisms and wire data
 */

import { MainLayout } from '@/components/templates'
import styles from './OrderList.Styles.module.css'

export function OrderList() {
  return (
    <MainLayout>
      <div className={styles.root}>{/* TODO: page content */}</div>
    </MainLayout>
  )
}
