import { useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

const KNOWN_ROUTES = [
  { path: "/", label: "Home", keywords: ["home", "main", "index", "start"] },
  {
    path: "/programs",
    label: "Programs",
    keywords: ["program", "programs", "cause", "causes", "project", "projects"],
  },
  {
    path: "/events",
    label: "Events",
    keywords: ["event", "events", "volunteer", "drive", "meetup", "drives"],
  },
  {
    path: "/donations",
    label: "Donations",
    keywords: ["donate", "donation", "donations", "give", "support", "fund"],
  },
  {
    path: "/saved-programs",
    label: "Saved Programs",
    keywords: ["saved", "bookmark", "bookmarks", "wishlist", "favorites"],
  },
  {
    path: "/login",
    label: "Login",
    keywords: ["login", "signin", "sign-in", "auth", "account"],
  },
  {
    path: "/register",
    label: "Register",
    keywords: ["register", "signup", "sign-up", "join"],
  },
];

function findSuggestedRoute(pathname) {
  const clean = String(pathname || "")
    .toLowerCase()
    .replace(/[^a-z0-9/-]/g, "");
  if (!clean || clean === "/") return null;

  for (const route of KNOWN_ROUTES) {
    if (route.path === "/") continue;
    const matched = route.keywords.some(
      (kw) => clean.includes(kw) || kw.includes(clean.replace(/^\//, ""))
    );
    if (matched) return route;
  }
  return null;
}

export default function NotFound() {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");

  const suggestedRoute = useMemo(
    () => findSuggestedRoute(location.pathname),
    [location.pathname]
  );

  function handleSearchSubmit(e) {
    e.preventDefault();
    const q = searchTerm.trim();
    if (!q) {
      navigate("/programs");
      return;
    }
    navigate(`/programs?q=${encodeURIComponent(q)}`);
  }

  function handleGoBack() {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate("/");
    }
  }

  return (
    <section
      className="empty-state container"
      style={{ maxWidth: "620px", margin: "0 auto", textAlign: "center" }}
    >
      <div className="empty-icon" aria-hidden="true">
        404
      </div>

      <span className="eyebrow">PAGE NOT FOUND</span>
      <h1>We couldn’t find that page</h1>
      <p>
        The link{" "}
        <code
          style={{
            padding: "2px 6px",
            borderRadius: "4px",
            background: "rgba(0, 0, 0, 0.06)",
            fontSize: "0.9em",
          }}
        >
          {location.pathname}
        </code>{" "}
        may have been moved, renamed, or does not exist.
      </p>

      {/* Smart Typo Suggestion */}
      {suggestedRoute && (
        <div
          className="notice"
          style={{
            margin: "16px auto",
            display: "inline-flex",
            alignItems: "center",
            gap: "10px",
            flexWrap: "wrap",
            justifyContent: "center",
          }}
        >
          <span>
            Did you mean <strong>{suggestedRoute.label}</strong>?
          </span>
          <Link className="button button-small" to={suggestedRoute.path}>
            Go to {suggestedRoute.label} →
          </Link>
        </div>
      )}

      {/* Search Programs Bar */}
      <form
        onSubmit={handleSearchSubmit}
        style={{
          display: "flex",
          gap: "8px",
          maxWidth: "420px",
          margin: "18px auto",
        }}
      >
        <input
          type="search"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search NGO programs..."
          aria-label="Search NGO programs"
          style={{ flex: 1 }}
        />
        <button type="submit" className="button button-small">
          Search
        </button>
      </form>

      {/* Primary Actions */}
      <div
        className="form-actions"
        style={{
          display: "flex",
          justifyContent: "center",
          gap: "10px",
          flexWrap: "wrap",
          marginTop: "12px",
        }}
      >
        <Link className="button" to="/">
          Go home
        </Link>
        <button
          type="button"
          className="button button-outline"
          onClick={handleGoBack}
        >
          ← Go back
        </button>
      </div>

      {/* Quick Navigation Links */}
      <div style={{ marginTop: "28px" }}>
        <span
          className="eyebrow"
          style={{ display: "block", marginBottom: "10px" }}
        >
          POPULAR SECTIONS
        </span>
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            flexWrap: "wrap",
            gap: "8px",
          }}
        >
          <Link className="button button-small button-outline" to="/programs">
            Programs
          </Link>
          <Link className="button button-small button-outline" to="/events">
            Events
          </Link>
          <Link className="button button-small button-outline" to="/donations">
            Donate
          </Link>
          <Link
            className="button button-small button-outline"
            to="/saved-programs"
          >
            Saved
          </Link>
        </div>
      </div>
    </section>
  );
}