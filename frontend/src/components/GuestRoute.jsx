import { Navigate } from "react-router-dom";

export default function GuestRoute({ children }) {
  const username = localStorage.getItem("username");
  const isLogged = !!username;

  if (isLogged) {
    // Redirect them to home, they shouldn't be accessing login/register
    return <Navigate to="/" replace />;
  }

  return children;
}
