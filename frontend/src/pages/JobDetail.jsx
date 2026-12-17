import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ago, api, label, salaryRange } from "../api";
import { useAuth } from "../auth.jsx";
import { Monogram, SaveButton } from "../components.jsx";
import { useToast } from "../toast.jsx";

function ApplyPanel({ job }) {
  const { user } = useAuth();
  const toast = useToast();
  const [existing, setExisting] = useState(undefined);
  const [form, setForm] = useState({ cover_letter: "", resume_url: "" });
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (user?.role !== "job_seeker") return;
    api("/applications/mine").then((list) => setExisting(list.find((a) => a.job_id === job.id) || null));
  }, [user, job.id]);

  if (!job.is_active) return <aside className="panel"><h2>Closed</h2><p className="muted">This role is no longer accepting applications.</p></aside>;
  if (!user) return (
    <aside className="panel">
      <h2>Interested?</h2>
      <p className="muted">Log in or create a job seeker account to apply.</p>
      <div className="stack"><Link className="btn" to="/login">Log in</Link><Link className="btn ghost" to="/register">Create account</Link></div>
    </aside>
  );
  if (user.role === "recruiter") return <aside className="panel"><p className="muted">Recruiter accounts can’t apply to jobs.</p></aside>;
  if (existing === undefined) return <aside className="panel"><p className="muted">Loading…</p></aside>;
  if (existing) return (
    <aside className="panel">
      <h2>Applied</h2>
      <p>Status: <span className={`status ${existing.status}`}>{label(existing.status)}</span></p>
      <Link to="/applications" className="small">View all applications →</Link>
    </aside>
  );

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      let resume_url = form.resume_url || null;
      if (file) {
        const fd = new FormData();
        fd.append("file", file);
        resume_url = (await api("/uploads/resume", { method: "POST", file: fd })).url;
      }
      const created = await api(`/jobs/${job.id}/apply`, { method: "POST", body: { cover_letter: form.cover_letter || null, resume_url } });
      setExisting(created);
      toast("Application sent");
    } catch (err) {
      if (err.status === 409) setExisting({ status: "applied" });
      else setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <aside className="panel">
      <h2>Apply</h2>
      <form onSubmit={submit} className="stack">
        <label>Resume
          <span className="file">
            <input type="file" accept=".pdf,.doc,.docx" onChange={(e) => setFile(e.target.files[0] || null)} />
          </span>
          <span className="hint">PDF, DOC or DOCX, up to 5 MB</span>
        </label>
        {!file && (
          <label>Or paste a link
            <input type="url" placeholder="https://…" value={form.resume_url} onChange={(e) => setForm({ ...form, resume_url: e.target.value })} />
          </label>
        )}
        <label>Cover letter <span className="hint">(optional)</span>
          <textarea rows="5" value={form.cover_letter} onChange={(e) => setForm({ ...form, cover_letter: e.target.value })} />
        </label>
        {error && <p className="error">{error}</p>}
        <button className="btn" disabled={busy}>{busy ? "Sending…" : "Submit application"}</button>
      </form>
    </aside>
  );
}

export default function JobDetail() {
  const { id } = useParams();
  const [job, setJob] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => { api(`/jobs/${id}`).then(setJob).catch((e) => setError(e.message)); }, [id]);

  if (error) return <p className="error">{error}</p>;
  if (!job) return <p className="muted">Loading…</p>;
  const salary = salaryRange(job);

  return (
    <>
      <Link to="/" className="back">← All jobs</Link>
      <header className="detail-head">
        <Monogram name={job.company.name} size="lg" />
        <div>
          <h1 className="page-title">{job.title}</h1>
          <p className="muted"><Link to={`/companies/${job.company.id}`}>{job.company.name}</Link> · {job.location} · posted {ago(job.created_at)}</p>
        </div>
        <SaveButton jobId={job.id} />
      </header>
      <div className="facts">
        <span className="chip">{label(job.job_type)}</span>
        {salary && <span className="chip plain">{salary}</span>}
      </div>

      <div className="cols">
        <article>
          <h2 className="section-title">About the role</h2>
          <div className="prose">{job.description}</div>
          <h2 className="section-title">About {job.company.name}</h2>
          <p className="prose">{job.company.description || "No company description yet."}</p>
        </article>
        <ApplyPanel job={job} />
      </div>
    </>
  );
}
