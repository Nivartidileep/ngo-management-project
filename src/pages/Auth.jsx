import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { loginUser, registerUser } from "../services/session.js";

export default function Auth({ mode = "login" }) {
  const isRegister = mode === "register";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const location = useLocation();

  function handleSubmit(event) {
    event.preventDefault();
    setError("");
    const user = isRegister ? (name.trim() ? registerUser(name, email) : null) : loginUser(email, password);
    if (!user) {
      setError(isRegister ? "Please enter your name." : "Invalid demo credentials. Use admin@hopebridge.org / admin123.");
      return;
    }
    navigate(location.state?.from?.pathname || (user.role === "admin" ? "/admin" : "/"));
  }

  return <section className="auth-wrap"><form className="auth-card" onSubmit={handleSubmit}><span className="eyebrow">{isRegister ? "JOIN OUR COMMUNITY" : "WELCOME BACK"}</span><h1>{isRegister ? "Create an account" : "Sign in"}</h1><p>{isRegister ? "Become part of the HopeBridge community." : "Sign in to continue supporting the causes you care about."}</p>{isRegister && <label>Full name<input value={name} onChange={(e) => setName(e.target.value)} required placeholder="Your name" /></label>}<label>Email address<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="you@example.com" /></label><label>Password<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength="6" placeholder="Enter password" /></label>{error && <div className="notice notice-error">{error}</div>}<button className="button button-full" type="submit">{isRegister ? "Create account" : "Login"}</button>{!isRegister && <div className="demo-hint">Demo: admin@hopebridge.org / admin123</div>}<div className="auth-switch">{isRegister ? "Already have an account? " : "New to HopeBridge? "}<Link to={isRegister ? "/login" : "/register"}>{isRegister ? "Login" : "Register"}</Link></div></form></section>;
}
