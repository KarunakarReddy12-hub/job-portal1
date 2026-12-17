import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth.jsx";

const home = (u) => (u.role === "recruiter" ? "/dashboard" : "/");

export function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [f, setF] = useState({ email: "", password: "" });
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    try { navigate(home(await login(f.email, f.password))); } catch (err) { setError(err.message); }
  };

  return (
    <form onSubmit={submit} className="auth stack">
      <h1 className="page-title">Welcome back</h1>
      <label>Email<input type="email" required autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></label>
      <label>Password<input type="password" required autoComplete="current-password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></label>
      {error && <p className="error">{error}</p>}
      <button className="btn">Log in</button>
      <p className="muted small">New here? <Link to="/register">Create an account</Link></p>
    </form>
  );
}

export function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [f, setF] = useState({ name: "", email: "", password: "", role: "job_seeker" });
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    try { navigate(home(await register(f))); } catch (err) { setError(err.message); }
  };

  return (
    <form onSubmit={submit} className="auth stack">
      <h1 className="page-title">Create your account</h1>
      <fieldset className="segmented">
        <legend className="sr">I am a</legend>
        {[["job_seeker", "Job seeker"], ["recruiter", "Recruiter"]].map(([v, t]) => (
          <label key={v} className={f.role === v ? "on" : ""}>
            <input type="radio" name="role" value={v} checked={f.role === v} onChange={() => setF({ ...f, role: v })} />
            {t}
          </label>
        ))}
      </fieldset>
      <label>Full name<input required autoComplete="name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
      <label>Email<input type="email" required autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></label>
      <label>Password
        <input type="password" required minLength={8} maxLength={72} autoComplete="new-password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
        <span className="hint">At least 8 characters</span>
      </label>
      {error && <p className="error">{error}</p>}
      <button className="btn">Create account</button>
      <p className="muted small">Already registered? <Link to="/login">Log in</Link></p>
    </form>
  );
}
