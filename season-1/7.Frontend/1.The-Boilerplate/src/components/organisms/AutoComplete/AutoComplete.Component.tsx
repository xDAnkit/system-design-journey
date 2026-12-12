/**
 * Layer: organisms > AutoComplete
 * Purpose: suggestion list for a text query, the input lives in the parent
 * Used by: SearchBar, CheckoutAddress, AdminProductForm
 * TODO: highlight the matched part, arrow key selection
 */

import { Text } from '@/components/atoms'
import type { AutoCompleteProps } from './AutoComplete.Types'
import styles from './AutoComplete.Styles.module.css'

export function AutoComplete({ items, label, emptyLabel, onPick }: AutoCompleteProps) {
  if (items.length === 0) {
    return (
      <p className={styles.empty} role="status">
        <Text size="sm" tone="muted">
          {emptyLabel}
        </Text>
      </p>
    )
  }

  return (
    <ul className={styles.root} aria-label={label}>
      {items.map((item) => (
        <li key={item.id}>
          <button type="button" className={styles.option} onClick={() => onPick(item.label)}>
            {item.label}
          </button>
        </li>
      ))}
    </ul>
  )
}
