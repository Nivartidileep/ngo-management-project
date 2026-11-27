import { Link, NavLink, useNavigate } from "react-router-dom";
import { getSession, logoutUser } from "../services/session.js";

export default function Navbar() {
  const user = getSession();
  const navigate = useNavigate();

  function handleLogout() {
    logoutUser();
    navigate("/");
    window.location.reload();
  }

  return (
    <header className="navbar">
      <div className="container nav-inner">
        <Link className="brand" to="/">
          <span className="brand-mark">N</span>
          <span>NGO-MANAGEMENT</span>
        </Link>
        <nav className="nav-links">
          <NavLink to="/">Home</NavLink>
          <NavLink to="/programs">Programs</NavLink>
          <NavLink to="/events">Events</NavLink>
          <NavLink to="/donations">Donations</NavLink>
          <NavLink to="/saved-programs">Saved</NavLink>
          {user?.role === "admin" && <NavLink to="/admin">Admin</NavLink>}
        </nav>
        <div className="nav-actions">
          {user ? (
            <>
              <span className="welcome">Hi, {user.name}</span>
              <button className="button button-small button-outline" onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <Link className="button button-small" to="/login">Login</Link>
          )}
        </div>
      </div>
    </header>
  );
}
