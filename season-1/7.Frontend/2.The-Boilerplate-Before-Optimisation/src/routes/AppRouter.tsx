/**
 * Reads appRoutes, wraps each page with its role guard and passes
 * navigate, search, path params and the redirect target as props.
 */
import { useEffect } from "react";
import {
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams,
} from "react-router";
import { ProtectedRoute } from "./ProtectedRoute";
import { RoleRoute } from "./RoleRoute";
import { appRoutes, type AppRoute, type PageNavigate } from "./routes.config";

const BRAND = "Jaldi - The Late";

function RouteScreen({
  route,
  navigate,
}: {
  route: AppRoute;
  navigate: PageNavigate;
}) {
  const Page = route.element;
  const location = useLocation();
  const params = useParams();
  const state = location.state as { from?: string } | null;

  useEffect(() => {
    document.title = `${route.title} | ${BRAND}`;
  }, [route.title]);

  const page = (
    <Page
      onNavigate={navigate}
      search={location.search}
      params={params}
      redirectTo={state?.from ?? null}
    />
  );

  if (route.role === "public") return page;

  return (
    <ProtectedRoute>
      <RoleRoute role={route.role}>{page}</RoleRoute>
    </ProtectedRoute>
  );
}

export function AppRouter() {
  const navigate = useNavigate();

  return (
    <Routes>
      {appRoutes.map((route) => (
        <Route
          key={route.path}
          path={route.path}
          element={<RouteScreen route={route} navigate={navigate} />}
        />
      ))}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
