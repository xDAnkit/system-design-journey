/**
 * Layer: pages > seller/Products
 * Purpose: seller catalog and stock
 * Used by: TODO wire a parent when the feature lands
 * TODO: compose organisms and wire data
 */

import { MainLayout } from '@/components/templates'
import styles from './Products.Styles.module.css'

export function Products() {
  return (
    <MainLayout>
      <div className={styles.root}>{/* TODO: page content */}</div>
    </MainLayout>
  )
}
