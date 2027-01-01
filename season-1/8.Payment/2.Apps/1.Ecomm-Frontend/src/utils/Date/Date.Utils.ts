/**
 * Pure function. No side effects, no network, no DOM.
 */
export function formatDate(value: Date) {
  return value.toISOString().slice(0, 10)
}

/**
 * Turns an ISO date string into a short readable day, for example 08 Dec 2026.
 * Falls back to the raw value when the input is not a date.
 */
export function formatDay(value: string, locale = 'en-IN') {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value

  return new Intl.DateTimeFormat(locale, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date)
}
