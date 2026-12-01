import { Link } from "react-router-dom";
import AppRoutes from "./routes/AppRoutes.jsx";
import Navbar from "./components/Navbar.jsx";
import "./App.css";

export default function App() {
  return (
    <>
      <Navbar />
      <main className="page-shell">
        <AppRoutes />
      </main>
      <footer className="footer">
        <div className="container footer-inner">
          <span>© {new Date().getFullYear()} HopeBridge NGO</span>
          <div style={{ display: "flex", gap: "16px" }}>
            <Link to="/programs">Programs</Link>
            <Link to="/events">Events</Link>
            <Link to="/donations">Donate</Link>
          </div>
        </div>
      </footer>
    </>
  );
}
