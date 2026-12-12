export interface PaginationProps {
  page: number
  totalPages: number
  label: string
  previousLabel: string
  nextLabel: string
  onChange: (page: number) => void
  className?: string
}
