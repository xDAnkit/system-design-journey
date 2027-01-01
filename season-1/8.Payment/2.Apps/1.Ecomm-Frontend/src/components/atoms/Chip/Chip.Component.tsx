/**
 * Layer: atoms > Chip
 * Purpose: filter or tag token, removable when a handler is passed
 * Used by: FilterSidebar, SearchBar, AdminTagsPage
 * TODO: selected state, keyboard nav for chip lists
 */

import { cx } from '@/utils/ClassNames'
import type { ChipProps } from './Chip.Types'
import styles from './Chip.Styles.module.css'

export function Chip({ children, onRemove, removeLabel, className }: ChipProps) {
  return (
    <span className={cx(styles.root, className)}>
      {children}
      {onRemove ? (
        <button
          type="button"
          className={styles.remove}
          onClick={onRemove}
          aria-label={removeLabel ?? 'Remove'}
        >
          <span aria-hidden="true">×</span>
        </button>
      ) : null}
    </span>
  )
}
