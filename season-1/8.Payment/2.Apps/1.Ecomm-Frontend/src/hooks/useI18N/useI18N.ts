/**
 * TODO: real implementation.
 * A hook never renders and never calls http directly.
 */
export function useI18N() {
  return { locale: 'en', t: (key: string) => key }
}
