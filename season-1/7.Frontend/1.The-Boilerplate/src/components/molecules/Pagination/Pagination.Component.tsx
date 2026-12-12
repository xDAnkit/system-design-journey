/**
 * Layer: molecules > Pagination
 * Purpose: previous and next page with a page counter
 * Used by: ProductGrid, OrderList, AdminOrdersPage
 * TODO: numbered page buttons, page size select
 */

import { Button } from '@/components/atoms'
import { cx } from '@/utils/ClassNames'
import type { PaginationProps } from './Pagination.Types'
import styles from './Pagination.Styles.module.css'

export function Pagination({
  page,
  totalPages,
  label,
  previousLabel,
  nextLabel,
  onChange,
  className,
}: PaginationProps) {
  return (
    <nav aria-label={label} className={cx(styles.root, className)}>
      <Button
        variant="secondary"
        size="sm"
        ariaLabel={previousLabel}
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
      >
        ‹
      </Button>
      <span className={styles.status} aria-live="polite">
        {page + ' / ' + totalPages}
      </span>
      <Button
        variant="secondary"
        size="sm"
        ariaLabel={nextLabel}
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
      >
        ›
      </Button>
    </nav>
  )
}
