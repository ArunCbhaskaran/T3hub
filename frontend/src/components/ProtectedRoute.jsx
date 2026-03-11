import { Navigate, useLocation } from "react-router-dom";

export default function ProtectedRoute({ children, allowedRoles }) {
  const username = localStorage.getItem("username");
  const role = localStorage.getItem("role");
  const isLogged = !!username;
  const location = useLocation();

  if (!isLogged) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    // Role not authorized, redirect to home or unauthorized page
    return <Navigate to="/home" replace />;
  }

  return children;
}
