/**
 * Layer: context > Auth
 * Purpose: app wide auth value backed by the mock auth service
 * Used by: App, guards, pages that read the current user
 */

import { createContext, useContext, useState, type ReactNode } from "react";
import {
  getCurrentUser,
  signIn as signInRequest,
  signOut as signOutRequest,
  updateProfile as updateProfileRequest,
} from "@/services/auth";
import type { UserSummary } from "@/types";
import type { AuthContextValue, ProfileInput } from "./Auth.Types";

const AuthContext = createContext<AuthContextValue | null>(null);

function wait(ms: number) {
  return new Promise<void>((resolve) => {
    setTimeout(resolve, ms);
  });
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserSummary | null>(() => getCurrentUser());

  async function signIn(email: string, password: string) {
    await wait(350);
    const next = signInRequest(email, password);
    setUser(next);
    return next;
  }

  function signOut() {
    signOutRequest();
    setUser(null);
  }

  function refreshSession() {
    const next = getCurrentUser();
    setUser(next);
    return next;
  }

  function updateProfile(input: ProfileInput) {
    if (!user) throw new Error("Sign in to update your profile.");
    const next = updateProfileRequest(user.id, input);
    setUser(next);
    return next;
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
