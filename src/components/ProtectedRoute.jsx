import { Navigate, useLocation } from "react-router-dom";
import { getSession } from "../services/session.js";

export default function ProtectedRoute({ children, adminOnly = false }) {
  const location = useLocation();
  const user = getSession();
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  if (adminOnly && user.role !== "admin") return <Navigate to="/" replace />;
  return children;
}
