/**
 * Layer: organisms > DataTable
 * Purpose: table with column config, empty text and paging
 * Used by: admin Orders, Products, Customers pages
 * TODO: sortable headers, row selection, sticky header
 */

import { Text } from '@/components/atoms'
import { Pagination } from '@/components/molecules'
import { cx } from '@/utils/ClassNames'
import type { DataTableProps } from './DataTable.Types'
import styles from './DataTable.Styles.module.css'

export function DataTable({
  label,
  columns,
  rows,
  emptyLabel,
  page,
  totalPages,
  paginationLabel,
  previousLabel,
  nextLabel,
  onPageChange,
}: DataTableProps) {
  if (rows.length === 0) {
    return (
      <p className={styles.empty} role="status">
        <Text tone="muted">{emptyLabel}</Text>
      </p>
    )
  }

  return (
    <div className={styles.root}>
      <div className={styles.scroll}>
        <table className={styles.table} aria-label={label}>
          <thead>
            <tr>
              {columns.map((column) => (
                <th
                  key={column.key}
                  scope="col"
                  className={cx(column.align === 'right' && styles.right)}
                >
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                {columns.map((column) => (
                  <td
                    key={column.key}
                    className={cx(column.align === 'right' && styles.right)}
                  >
                    {row.cells[column.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Pagination
        page={page}
        totalPages={totalPages}
        label={paginationLabel}
        previousLabel={previousLabel}
        nextLabel={nextLabel}
        onChange={onPageChange}
      />
    </div>
  )
}
