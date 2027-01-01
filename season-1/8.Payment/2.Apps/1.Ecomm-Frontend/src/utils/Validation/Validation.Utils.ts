/**
 * Pure function. No side effects, no network, no DOM.
 */
export function isEmail(value: string) {
  return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value)
}
