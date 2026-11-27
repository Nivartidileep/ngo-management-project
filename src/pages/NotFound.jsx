import { Link } from "react-router-dom";
export default function NotFound() {
  return <section className="empty-state container"><div className="empty-icon">404</div><h1>Page not found</h1><p>The page you are looking for does not exist.</p><Link className="button" to="/">Go home</Link></section>;
}
