/**
 * TODO: real implementation.
 * A hook never renders and never calls http directly.
 */
export function useMediaQuery(query: string) {
  return { query, matches: false }
}
