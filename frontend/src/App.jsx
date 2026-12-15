import { Link, NavLink, Navigate, Route, Routes, useNavigate } from "react-router-dom";
import { useAuth } from "./auth.jsx";
import Jobs from "./pages/Jobs.jsx";
import JobDetail from "./pages/JobDetail.jsx";
import { Login, Register } from "./pages/AuthPages.jsx";
import MyApplications from "./pages/MyApplications.jsx";
import Dashboard from "./pages/Dashboard.jsx";

function Protected({ role, children }) {
  const { user, loading } = useAuth();
  if (loading) return <p className="muted">Loading…</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) return <Navigate to="/" replace />;
  return children;
}

function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  return (
    <header className="header">
      <div className="wrap header-inner">
        <Link to="/" className="brand">Openings</Link>
        <nav>
          <NavLink to="/" end>Jobs</NavLink>
          {user?.role === "job_seeker" && <NavLink to="/applications">My applications</NavLink>}
          {user?.role === "recruiter" && <NavLink to="/dashboard">Recruiter dashboard</NavLink>}
        </nav>
        <div className="auth-box">
          {user ? (
            <>
              <span className="muted">{user.name}</span>
              <button className="btn ghost" onClick={() => { logout(); navigate("/"); }}>Log out</button>
            </>
          ) : (
            <>
              <Link className="btn ghost" to="/login">Log in</Link>
              <Link className="btn" to="/register">Sign up</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

export default function App() {
  return (
    <>
      <Header />
      <main className="wrap">
        <Routes>
          <Route path="/" element={<Jobs />} />
          <Route path="/jobs/:id" element={<JobDetail />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/applications" element={<Protected role="job_seeker"><MyApplications /></Protected>} />
          <Route path="/dashboard" element={<Protected role="recruiter"><Dashboard /></Protected>} />
          <Route path="*" element={<p className="muted">Page not found.</p>} />
        </Routes>
      </main>
    </>
  );
}
