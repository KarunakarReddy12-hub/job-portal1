import { Link, useNavigate } from "react-router-dom";
import { ago, label, salaryRange } from "./api";
import { useAuth } from "./auth.jsx";
import { useSaved } from "./saved.jsx";

export function Monogram({ name, size = "md" }) {
  return <span className={`mono ${size}`} aria-hidden="true">{(name || "?").trim().charAt(0).toUpperCase()}</span>;
}

export function SaveButton({ jobId }) {
  const { user } = useAuth();
  const { ids, toggle } = useSaved();
  const navigate = useNavigate();
  if (user?.role === "recruiter") return null;
  const on = ids.has(jobId);
  return (
    <button
      className={`icon-btn ${on ? "on" : ""}`}
      aria-pressed={on}
      aria-label={on ? "Remove from saved jobs" : "Save job"}
      onClick={() => (user ? toggle(jobId) : navigate("/login"))}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill={on ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
        <path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4.5L5 21V4a1 1 0 0 1 1-1z" />
      </svg>
    </button>
  );
}

export function JobRow({ job }) {
  const salary = salaryRange(job);
  return (
    <li className="job">
      <Link to={`/jobs/${job.id}`} className="job-main">
        <Monogram name={job.company.name} />
        <div>
          <h3>{job.title}</h3>
          <p className="muted">{job.company.name} · {job.location}</p>
        </div>
      </Link>
      <div className="job-side">
        <span className="chip">{label(job.job_type)}</span>
        {salary && <span className="salary">{salary}</span>}
        <span className="when">{ago(job.created_at)}</span>
        <SaveButton jobId={job.id} />
      </div>
    </li>
  );
}

export const Empty = ({ title, children }) => (
  <div className="empty">
    <h3>{title}</h3>
    <p className="muted">{children}</p>
  </div>
);
