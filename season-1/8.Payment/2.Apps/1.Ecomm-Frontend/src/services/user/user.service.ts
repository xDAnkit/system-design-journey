import { getAccountUsers, getCurrentUser } from "@/services/auth";
import type { User } from "./user.types";

/**
 * Mock user lookups that read from the auth account store.
 */
export function getProfile(): User | null {
  return getCurrentUser();
}

export function listUsers(): User[] {
  return getAccountUsers();
}
