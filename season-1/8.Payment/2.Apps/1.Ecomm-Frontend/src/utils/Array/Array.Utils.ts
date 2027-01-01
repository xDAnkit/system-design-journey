/**
 * Pure function. No side effects, no network, no DOM.
 */
export function unique(items: string[]) {
  return [...new Set(items)]
}
