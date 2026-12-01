import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { getSession, logoutUser, subscribeToSession } from "../services/session.js";

export default function Navbar() {
  const navigate = useNavigate();
  const savedCount = useSelector((state) =>
    Array.isArray(state.savedPrograms) ? state.savedPrograms.length : 0
  );
  const [session, setSession] = useState(() => getSession());
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const unsubscribe = subscribeToSession((nextSession) => {
      setSession(nextSession);
    });
    return unsubscribe;
  }, []);

  function handleLogout() {
    logoutUser();
    setSession(null);
    setMenuOpen(false);
    navigate("/login", { replace: true });
  }

  function closeMenu() {
    setMenuOpen(false);
  }

  const navLinkClass = ({ isActive }) =>
    isActive ? "nav-link nav-link-active" : "nav-link";

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand" onClick={closeMenu}>
          <span className="brand-mark" aria-hidden="true">
            H
          </span>
          <span className="brand-text">
            <strong>HopeBridge</strong>
            <small>NGO Management</small>
          </span>
        </Link>

        <button
          type="button"
          className="nav-toggle"
          aria-expanded={menuOpen}
          aria-label="Toggle navigation menu"
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? "✕" : "☰"}
        </button>

        <nav className={`nav-menu ${menuOpen ? "nav-menu-open" : ""}`}>
          <NavLink to="/" end className={navLinkClass} onClick={closeMenu}>
            Home
          </NavLink>
          <NavLink to="/programs" className={navLinkClass} onClick={closeMenu}>
            Programs
          </NavLink>
          <NavLink
            to="/saved-programs"
            className={navLinkClass}
            onClick={closeMenu}
          >
            Saved{savedCount > 0 ? ` (${savedCount})` : ""}
          </NavLink>
          <NavLink to="/events" className={navLinkClass} onClick={closeMenu}>
            Events
          </NavLink>
          <NavLink to="/donations" className={navLinkClass} onClick={closeMenu}>
            Donate
          </NavLink>

          {session ? (
            <>
              <NavLink to="/admin" className={navLinkClass} onClick={closeMenu}>
                Admin
              </NavLink>
              <button
                type="button"
                className="button button-small button-outline"
                onClick={handleLogout}
              >
                Logout
              </button>
            </>
          ) : (
            <NavLink
              to="/login"
              className="button button-small"
              onClick={closeMenu}
            >
              Admin Login
            </NavLink>
          )}
        </nav>
      </div>
    </header>
  );
}