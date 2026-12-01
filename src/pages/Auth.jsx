import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  DEMO_CREDENTIALS,
  getSession,
  loginUser,
  logoutUser,
  subscribeToSession,
} from "../services/session.js";

export default function Auth() {
  const navigate = useNavigate();
  const location = useLocation();

  const [session, setSession] = useState(() => getSession());
  const [email, setEmail] = useState(DEMO_CREDENTIALS.email);
  const [password, setPassword] = useState(DEMO_CREDENTIALS.password);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const redirectTo = location.state?.from || "/admin";
  const redirectReason = location.state?.reason || "";

  useEffect(() => {
    const unsubscribe = subscribeToSession((nextSession) => {
      setSession(nextSession);
    });
    return unsubscribe;
  }, []);

  function handleFillDemo() {
    setError("");
    setEmail(DEMO_CREDENTIALS.email);
    setPassword(DEMO_CREDENTIALS.password);
  }

  function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const result = loginUser({ email, password });
      if (!result.ok) {
        setError(result.error || "Sign-in failed.");
        return;
      }
      navigate(redirectTo, { replace: true });
    } finally {
      setSubmitting(false);
    }
  }

  function handleSignOut() {
    logoutUser();
    setError("");
  }

  return (
    <section className="section container">
      <div className="page-heading">
        <span className="eyebrow">ADMIN PORTAL</span>
        <h1>Sign in to HopeBridge</h1>
        <p>
          Access program management tools, update funding targets, and oversee
          community initiatives.
        </p>
      </div>

      {redirectReason && !session && (
        <div className="notice notice-error" role="alert">
          {redirectReason}
        </div>
      )}

      {error && (
        <div className="notice notice-error" role="alert">
          {error}
        </div>
      )}

      {session ? (
        <div
          className="admin-form"
          style={{ maxWidth: "520px", margin: "0 auto" }}
        >
          <span className="eyebrow">ACTIVE SESSION</span>
          <h2 style={{ marginTop: "6px" }}>Signed in as {session.name}</h2>
          <p style={{ color: "var(--muted)", marginTop: "4px" }}>
            Email: <strong>{session.email}</strong> · Role:{" "}
            <strong>{session.role}</strong>
          </p>
          <div className="form-actions" style={{ marginTop: "18px" }}>
            <Link to="/admin" className="button">
              Go to Admin Dashboard
            </Link>
            <button
              type="button"
              className="button button-outline"
              onClick={handleSignOut}
            >
              Sign out
            </button>
          </div>
        </div>
      ) : (
        <form
          className="admin-form auth-form"
          onSubmit={handleSubmit}
          style={{ maxWidth: "520px", margin: "0 auto" }}
        >
          <div
            style={{
              background: "var(--surface-subtle)",
              border: "1px solid var(--border)",
              borderRadius: "10px",
              padding: "12px 14px",
              marginBottom: "18px",
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "10px",
              fontSize: "0.86rem",
            }}
          >
            <div>
              <strong>Demo Admin:</strong> {DEMO_CREDENTIALS.email} /{" "}
              <code>{DEMO_CREDENTIALS.password}</code>
            </div>
            <button
              type="button"
              className="button button-small button-outline"
              onClick={handleFillDemo}
            >
              Fill Demo
            </button>
          </div>

          <div
            style={{ display: "flex", flexDirection: "column", gap: "16px" }}
          >
            <label>
              Email address *
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@hopebridge.org"
                required
              />
            </label>

            <label>
              Password *
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </label>
          </div>

          <div className="form-actions" style={{ marginTop: "20px" }}>
            <button type="submit" className="button" disabled={submitting}>
              {submitting ? "Signing in..." : "Sign in"}
            </button>
            <Link to="/" className="button button-outline">
              Back to Home
            </Link>
          </div>
        </form>
      )}
    </section>
  );
}