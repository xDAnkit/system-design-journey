/**
 * TODO: real implementation.
 * A hook never renders and never calls http directly.
 */
export function useTheme() {
  return { theme: 'light' as const }
}
