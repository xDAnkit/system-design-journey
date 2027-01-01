/**
 * TODO: real implementation.
 * A hook never renders and never calls http directly.
 */
export function useRBAC(permission: string) {
  return { permission, allowed: false }
}
