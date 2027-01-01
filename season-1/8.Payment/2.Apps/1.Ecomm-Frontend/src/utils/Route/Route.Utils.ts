/**
 * Pure function. No side effects, no network, no DOM.
 */
import type { UserRole } from "@/types";

export function roleHomePath(role: UserRole | string) {
  const value = String(role).toLowerCase();
  if (value === "admin") return "/pay/admin/gateways";
  return "/pay/orders";
}

export function accountLabel(name?: string) {
  if (!name) return "Login";
  return name.trim().split(/\s+/)[0] || "Account";
}
