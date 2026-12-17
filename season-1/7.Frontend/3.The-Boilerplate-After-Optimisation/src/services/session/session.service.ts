import { readStorage, removeStorage, writeStorage } from "@/services/storage";

/**
 * Keeps the current mock session in local storage.
 */
export interface SessionInfo {
  userId: string | null;
  token: string | null;
}

const SESSION_KEY = "shopfront.session";

export function readSession(): SessionInfo {
  const raw = readStorage(SESSION_KEY);
  if (!raw) return { userId: null, token: null };

  try {
    const parsed = JSON.parse(raw) as Partial<SessionInfo>;
    return {
      userId: typeof parsed.userId === "string" ? parsed.userId : null,
      token: typeof parsed.token === "string" ? parsed.token : null,
    };
  } catch {
    return { userId: null, token: null };
  }
}

export function writeSession(info: SessionInfo): void {
  writeStorage(SESSION_KEY, JSON.stringify(info));
}

export function clearSession(): void {
  removeStorage(SESSION_KEY);
}
