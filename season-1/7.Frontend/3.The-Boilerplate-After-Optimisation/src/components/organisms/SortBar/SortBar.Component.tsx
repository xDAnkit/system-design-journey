/**
 * Layer: organisms > SortBar
 * Purpose: result count and sort order above a product list
 * Used by: Catalog page, seller products page
 * TODO: grid and list view toggle
 */

import { Text } from '@/components/atoms'
import { Select } from '@/components/molecules'
import type { SortBarProps } from './SortBar.Types'
import styles from './SortBar.Styles.module.css'

export function SortBar({ label, countText, sortLabel, value, options, onChange }: SortBarProps) {
  return (
    <div className={styles.root} aria-label={label}>
      <Text as="p" size="sm" tone="muted">
        {countText}
      </Text>

      <div className={styles.sort}>
        <Select label={sortLabel} value={value} options={options} onChange={onChange} />
      </div>
    </div>
  )
}
