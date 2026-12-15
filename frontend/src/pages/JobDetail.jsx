import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api, label, salaryRange } from "../api";
import { useAuth } from "../auth.jsx";

export default function JobDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [job, setJob] = useState(null);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ cover_letter: "", resume_url: "" });
  const [applied, setApplied] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    api(`/jobs/${id}`).then(setJob).catch((e) => setError(e.message));
  }, [id]);

  const apply = async (e) => {
    e.preventDefault();
    setMsg("");
    try {
      await api(`/jobs/${id}/apply`, { method: "POST", body: form });
      setApplied(true);
    } catch (err) {
      if (err.status === 409) setApplied(true);
      else setMsg(err.message);
    }
  };

  if (error) return <p className="error">{error}</p>;
  if (!job) return <p className="muted">Loading…</p>;

  return (
    <article className="detail">
      <Link to="/" className="muted small">← All jobs</Link>
      <h1>{job.title}</h1>
      <p className="muted">{job.company.name} · {job.location} · {label(job.job_type)}</p>
      {salaryRange(job) && <p><strong>{salaryRange(job)}</strong> per year</p>}
      <div className="prose">{job.description}</div>

      <section className="card">
        <h2>About {job.company.name}</h2>
        <p>{job.company.description || "No company description yet."}</p>
        {job.company.website && <a href={job.company.website} target="_blank" rel="noreferrer">{job.company.website}</a>}
      </section>

      <section className="card">
        {!user && <p>To apply, <Link to="/login">log in</Link> or <Link to="/register">create a job seeker account</Link>.</p>}
        {user?.role === "recruiter" && <p className="muted">Recruiter accounts can’t apply to jobs.</p>}
        {user?.role === "job_seeker" && applied && <p className="ok">Application sent. Track it under <Link to="/applications">My applications</Link>.</p>}
        {user?.role === "job_seeker" && !applied && (
          <form onSubmit={apply} className="stack">
            <h2>Apply for this job</h2>
            <label>Resume link
              <input type="url" placeholder="https://drive.google.com/…" value={form.resume_url} onChange={(e) => setForm({ ...form, resume_url: e.target.value })} />
            </label>
            <label>Cover letter
              <textarea rows="5" value={form.cover_letter} onChange={(e) => setForm({ ...form, cover_letter: e.target.value })} />
            </label>
            {msg && <p className="error">{msg}</p>}
            <button className="btn">Submit application</button>
          </form>
        )}
      </section>
    </article>
  );
}
