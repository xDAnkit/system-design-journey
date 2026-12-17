/**
 * TODO: real implementation.
 * A hook never renders and never calls http directly.
 */
export function usePagination(total: number) {
  return { total, page: 1 }
}
