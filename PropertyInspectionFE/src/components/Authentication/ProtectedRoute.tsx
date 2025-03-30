// ProtectedRoute.tsx
import React, { FC } from "react";
import { Navigate } from "react-router";
import { useLogin} from "../../contexts/LoginContext";
import { Role } from "../../types/models";

interface ProtectedRouteProps {
  allowedRoles?: Role[];
  children: React.ReactNode;
}

const ProtectedRoute: FC<ProtectedRouteProps> = ({ allowedRoles, children }) => {
  const { isLoggedIn, user } = useLogin();

  // If not logged in, redirect to login page
  if (!isLoggedIn) {
    return <Navigate to="/login" replace />;
  }

  // If allowedRoles are defined and user's role is not in the list, redirect to unauthorized page
  if (allowedRoles && (!user || !allowedRoles.includes(user.role))) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
