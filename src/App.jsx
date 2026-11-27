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
          <span>Small actions. Lasting change.</span>
        </div>
      </footer>
    </>
  );
}
