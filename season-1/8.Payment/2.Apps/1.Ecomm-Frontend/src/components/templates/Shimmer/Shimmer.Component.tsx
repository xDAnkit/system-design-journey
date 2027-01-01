/**
 * Layer: templates > Shimmer
 * Purpose: placeholder block for a loading section
 * Used by: Dashboard, Catalog, DataTable loading state
 * TODO: skeleton shapes for cards and tables
 */

import { Skeleton } from '@/components/atoms'
import type { ShimmerProps } from './Shimmer.Types'
import styles from './Shimmer.Styles.module.css'

export function Shimmer({ lines = 3, label }: ShimmerProps) {
  return (
    <div className={styles.root} role="status" aria-label={label}>
      {Array.from({ length: lines }, (_, index) => (
        <Skeleton key={index} height="var(--space-4)" />
      ))}
    </div>
  )
}
