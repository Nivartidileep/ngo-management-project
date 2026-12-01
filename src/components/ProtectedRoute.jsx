import { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { getSession, subscribeToSession } from "../services/session.js";

export default function ProtectedRoute({ children, requiredRole = "admin" }) {
  const location = useLocation();
  const [session, setSession] = useState(() => getSession());

  useEffect(() => {
    const unsubscribe = subscribeToSession((nextSession) => {
      setSession(nextSession);
    });
    return unsubscribe;
  }, []);

  if (!session || !session.token) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: `${location.pathname}${location.search || ""}`,
          reason: "Please sign in to access the admin dashboard.",
        }}
      />
    );
  }

  if (requiredRole && session.role && session.role !== requiredRole) {
    return (
      <Navigate
        to="/"
        replace
        state={{
          reason: "Your account does not have permission to view that page.",
        }}
      />
    );
  }

  return children;
}