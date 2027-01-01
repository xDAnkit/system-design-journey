/**
 * The only module allowed to touch localStorage.
 */
export function readStorage(key: string): string | null {
  if (typeof localStorage === "undefined") return null;
  return localStorage.getItem(key);
}

export function writeStorage(key: string, value: string): void {
  if (typeof localStorage === "undefined") return;
  localStorage.setItem(key, value);
}

export function removeStorage(key: string): void {
  if (typeof localStorage === "undefined") return;
  localStorage.removeItem(key);
}
