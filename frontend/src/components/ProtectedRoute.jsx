// File: ProtectedRoute.jsx
// Purpose: Route guard component enforcing authentication and role-based access in React Router.
// Important functionality:
//   - Redirects unauthenticated visitors to /login.
//   - Redirects users whose role is not listed in the allowed roles prop to /dashboard.

import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ roles }) {
  const { user } = useAuth();

  if (!user) return <Navigate to="/login" replace />;

  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}
