import { Navigate, Outlet, useLocation } from "react-router";
import type { Role } from "../api/types";
import { FullPageSpinner } from "../components/Feedback";
import { useAuth } from "./AuthContext";

/** Route guard: requires a session and, optionally, one of the given roles. */
export function RequireAuth({ roles }: { roles?: Role[] }) {
  const { user, ready } = useAuth();
  const location = useLocation();

  if (!ready) return <FullPageSpinner />;
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }
  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/app" replace />;
  }
  return <Outlet />;
}
