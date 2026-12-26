import { Navigate, useLocation } from "react-router-dom";
import { isLoggedIn } from "../services/session";

function ProtectedRoute({ children }) {

  const { pathname } = useLocation();

  if (!isLoggedIn()) {
    // Login sends them back here, for example to an SOS link
    return <Navigate to="/" replace state={{ from: pathname }} />;
  }

  return children;
}

export default ProtectedRoute;
