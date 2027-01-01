/**
 * Pure function. No side effects, no network, no DOM.
 */
export function isEmpty(value: Record<string, unknown>) {
  return Object.keys(value).length === 0
}
