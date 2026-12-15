import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, label } from "../api";

const STATUSES = ["applied", "reviewing", "shortlisted", "rejected", "hired"];
const TYPES = ["full_time", "part_time", "contract", "internship", "remote"];

function CompanyForm({ onDone }) {
  const [f, setF] = useState({ name: "", location: "", website: "", description: "" });
  const [error, setError] = useState("");
  const submit = async (e) => {
    e.preventDefault();
    try {
      await api("/companies", { method: "POST", body: f });
      setF({ name: "", location: "", website: "", description: "" });
      onDone();
    } catch (err) { setError(err.message); }
  };
  return (
    <form onSubmit={submit} className="card stack">
      <h3>Add a company</h3>
      <input required placeholder="Company name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
      <input placeholder="Location" value={f.location} onChange={(e) => setF({ ...f, location: e.target.value })} />
      <input placeholder="Website" value={f.website} onChange={(e) => setF({ ...f, website: e.target.value })} />
      <textarea rows="3" placeholder="What does the company do?" value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} />
      {error && <p className="error">{error}</p>}
      <button className="btn">Save company</button>
    </form>
  );
}

function JobForm({ companies, onDone }) {
  const blank = { title: "", description: "", location: "", job_type: "full_time", salary_min: "", salary_max: "", company_id: companies[0]?.id ?? "" };
  const [f, setF] = useState(blank);
  const [error, setError] = useState("");
  const num = (v) => (v === "" ? null : Number(v));
  const submit = async (e) => {
    e.preventDefault();
    try {
      await api("/jobs", { method: "POST", body: { ...f, company_id: Number(f.company_id), salary_min: num(f.salary_min), salary_max: num(f.salary_max) } });
      setF(blank);
      setError("");
      onDone();
    } catch (err) { setError(err.message); }
  };
  if (!companies.length) return <div className="card"><p className="muted">Add a company first, then you can post jobs for it.</p></div>;
  return (
    <form onSubmit={submit} className="card stack">
      <h3>Post a job</h3>
      <select value={f.company_id} onChange={(e) => setF({ ...f, company_id: e.target.value })}>
        {companies.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
      </select>
      <input required placeholder="Job title" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} />
      <div className="two">
        <input required placeholder="Location" value={f.location} onChange={(e) => setF({ ...f, location: e.target.value })} />
        <select value={f.job_type} onChange={(e) => setF({ ...f, job_type: e.target.value })}>
          {TYPES.map((t) => <option key={t} value={t}>{label(t)}</option>)}
        </select>
      </div>
      <div className="two">
        <input type="number" min="0" placeholder="Min salary (₹/yr)" value={f.salary_min} onChange={(e) => setF({ ...f, salary_min: e.target.value })} />
        <input type="number" min="0" placeholder="Max salary (₹/yr)" value={f.salary_max} onChange={(e) => setF({ ...f, salary_max: e.target.value })} />
      </div>
      <textarea required rows="5" placeholder="Describe the role and requirements" value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} />
      {error && <p className="error">{error}</p>}
      <button className="btn">Publish job</button>
    </form>
  );
}

function Applicants({ jobId }) {
  const [apps, setApps] = useState(null);
  useEffect(() => { api(`/jobs/${jobId}/applications`).then(setApps); }, [jobId]);
  const setStatus = async (id, status) => {
    const updated = await api(`/applications/${id}/status`, { method: "PATCH", body: { status } });
    setApps((list) => list.map((a) => (a.id === id ? updated : a)));
  };
  if (!apps) return <p className="muted small">Loading applicants…</p>;
  if (!apps.length) return <p className="muted small">No applications yet.</p>;
  return (
    <ul className="applicants">
      {apps.map((a) => (
        <li key={a.id}>
          <div>
            <strong>{a.applicant.name}</strong> <span className="muted small">{a.applicant.email}</span>
            {a.resume_url && <> · <a href={a.resume_url} target="_blank" rel="noreferrer">Resume</a></>}
            {a.cover_letter && <p className="small">{a.cover_letter}</p>}
          </div>
          <select value={a.status} onChange={(e) => setStatus(a.id, e.target.value)} aria-label={`Status for ${a.applicant.name}`}>
            {STATUSES.map((s) => <option key={s} value={s}>{label(s)}</option>)}
          </select>
        </li>
      ))}
    </ul>
  );
}

export default function Dashboard() {
  const [companies, setCompanies] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [open, setOpen] = useState(null);

  const load = () => {
    api("/companies/mine").then(setCompanies);
    api("/jobs/mine").then(setJobs);
  };
  useEffect(load, []);

  const toggle = async (j) => { await api(`/jobs/${j.id}`, { method: "PUT", body: { is_active: !j.is_active } }); load(); };
  const remove = async (j) => {
    if (!window.confirm(`Delete “${j.title}” and its applications?`)) return;
    await api(`/jobs/${j.id}`, { method: "DELETE" });
    load();
  };

  return (
    <>
      <h1>Recruiter dashboard</h1>
      <div className="grid">
        <div className="stack">
          <CompanyForm onDone={load} />
          <JobForm key={companies.length} companies={companies} onDone={load} />
        </div>
        <div>
          <h2>Your jobs</h2>
          {jobs.length === 0 && <p className="muted">Nothing posted yet.</p>}
          <ul className="list">
            {jobs.map((j) => (
              <li key={j.id} className="card">
                <div className="row plain">
                  <div>
                    <Link to={`/jobs/${j.id}`}><h3>{j.title}</h3></Link>
                    <p className="muted small">{j.company.name} · {j.location} · {j.is_active ? "Open" : "Closed"}</p>
                  </div>
                  <div className="row-meta">
                    <button className="btn ghost small" onClick={() => setOpen(open === j.id ? null : j.id)}>{open === j.id ? "Hide applicants" : "Applicants"}</button>
                    <button className="btn ghost small" onClick={() => toggle(j)}>{j.is_active ? "Close" : "Reopen"}</button>
                    <button className="btn ghost small danger" onClick={() => remove(j)}>Delete</button>
                  </div>
                </div>
                {open === j.id && <Applicants jobId={j.id} />}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}
