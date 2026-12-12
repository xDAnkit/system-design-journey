import type { ReactNode } from 'react'

export interface DataTableColumn {
  key: string
  label: string
  align?: 'left' | 'right'
}

export interface DataTableRow {
  id: string
  cells: Record<string, ReactNode>
}

export interface DataTableProps {
  label: string
  columns: DataTableColumn[]
  rows: DataTableRow[]
  emptyLabel: string
  page: number
  totalPages: number
  paginationLabel: string
  previousLabel: string
  nextLabel: string
  onPageChange: (page: number) => void
}
