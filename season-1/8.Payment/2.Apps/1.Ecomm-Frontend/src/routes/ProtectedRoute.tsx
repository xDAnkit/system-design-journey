/**
 * Sends a signed out user to the payment login and remembers where they came from.
 */
import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router";
import { useAuth } from "@/context/Auth";

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    return (
      <Navigate
        to="/pay/login"
        replace
        state={{ from: location.pathname + location.search }}
      />
    );
  }

  return children;
}
