/**
 * Layer: context > Auth
 * Purpose: app wide auth value backed by the payment backend session
 * Used by: App, guards, pages that read the current user
 */

import { createContext, useContext, type ReactNode } from "react";
import {
  clearPaySession,
  payLogin,
  readPaySession,
} from "@/services/payment";
import type { UserSummary, UserRole } from "@/types";
import type { AuthContextValue, ProfileInput } from "./Auth.Types";

const AuthContext = createContext<AuthContextValue | null>(null);

function toUserSummary(): UserSummary | null {
  const session = readPaySession();
  if (!session) return null;
  const { user } = session;
  const role: UserRole = user.role.toLowerCase() === "admin" ? "admin" : "customer";
  return {
    id: String(user.id),
    name: user.name,
    email: user.email,
    role,
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  // The session lives in local storage, so read it on every render to stay in sync.
  const user = toUserSummary();

  async function signIn(email: string, password: string) {
    await payLogin(email, password);
    const next = toUserSummary();
    if (!next) throw new Error("Login failed.");
    return next;
  }

  function signOut() {
    clearPaySession();
  }

  function refreshSession() {
    return toUserSummary();
  }

  function updateProfile(_input: ProfileInput): UserSummary {
    throw new Error("Profile update is not available in this demo.");
  }

  const value: AuthContextValue = {
    user,
    signIn,
    signOut,
    refreshSession,
    updateProfile,
  };

  return <AuthContext value={value}>{children}</AuthContext>;
}

// A context module exports a provider and its hook on purpose.
// oxlint-disable-next-line react/only-export-components
export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside AuthProvider");
  return value;
}