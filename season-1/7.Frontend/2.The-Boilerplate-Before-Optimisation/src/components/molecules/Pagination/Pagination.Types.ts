export interface PaginationProps {
  page: number;
  totalPages: number;
  label: string;
  previousLabel: string;
  nextLabel: string;
  onChange: (page: number) => void;
  className?: string;
  pageSize?: number;
  pageSizeOptions?: number[];
  pageSizeLabel?: string;
  onPageSizeChange?: (pageSize: number) => void;
}
