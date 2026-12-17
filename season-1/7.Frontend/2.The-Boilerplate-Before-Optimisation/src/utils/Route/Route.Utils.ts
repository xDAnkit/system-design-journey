/**
 * Pure function. No side effects, no network, no DOM.
 */
import type { UserRole } from "@/types";

export function roleHomePath(role: UserRole) {
  if (role === "admin") return "/admin";
  if (role === "seller") return "/seller";
  return "/dashboard";
}

export function accountLabel(name?: string) {
  if (!name) return "Login";
  return name.trim().split(/\s+/)[0] || "Account";
}
