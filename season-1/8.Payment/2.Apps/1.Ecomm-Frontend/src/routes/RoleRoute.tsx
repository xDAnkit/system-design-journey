/**
 * Blocks a role that may not open the page and sends it to its own home.
 */
import type { ReactNode } from "react";
import { Navigate } from "react-router";
import { useAuth } from "@/context/Auth";
import { roleHomePath } from "@/utils";
import type { RouteRole } from "./routes.config";

export function RoleRoute({
  role,
  children,
}: {
  role: RouteRole;
  children: ReactNode;
}) {
  const { user } = useAuth();

  if (!user) return <Navigate to="/pay/login" replace />;
  if (role === "public") return children;
  if (role === "customer") {
    if (user.role !== "customer")
      return <Navigate to={roleHomePath(user.role)} replace />;
    return children;
  }
  if (user.role !== role)
    return <Navigate to={roleHomePath(user.role)} replace />;

  return children;
}
