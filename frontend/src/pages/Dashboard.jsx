import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ago, api, fileUrl, label } from "../api";
import { Empty, Monogram } from "../components.jsx";
import { useToast } from "../toast.jsx";

const STATUSES = ["applied", "reviewing", "shortlisted", "rejected", "hired"];
const TYPES = ["full_time", "part_time", "contract", "internship", "remote"];

function Applicants({ jobId }) {
  const toast = useToast();
  const [apps, setApps] = useState(null);
  useEffect(() => { api(`/jobs/${jobId}/applications`).then(setApps); }, [jobId]);

  const setStatus = async (id, status) => {
    const updated = await api(`/applications/${id}/status`, { method: "PATCH", body: { status } });
    setApps((list) => list.map((a) => (a.id === id ? updated : a)));
    toast(`Marked ${label(status)}`);
  };

  if (!apps) return <p className="muted small">Loading applicants…</p>;
  if (!apps.length) return <p className="muted small">No applications yet.</p>;
  return (
    <ul className="applicants">
      {apps.map((a) => (
        <li key={a.id}>
          <div className="app-main">
            <strong>{a.applicant.name}</strong>
            <span className="muted small"> {a.applicant.email} · {ago(a.created_at)}</span>
            <div className="app-links">
              {a.resume_url && <a href={fileUrl(a.resume_url)} target="_blank" rel="noreferrer">Resume ↗</a>}
              {a.cover_letter && (
                <details><summary>Cover letter</summary><p className="prose small">{a.cover_letter}</p></details>
              )}
            </div>
          </div>
          <select value={a.status} onChange={(e) => setStatus(a.id, e.target.value)} aria-label={`Status for ${a.applicant.name}`}>
            {STATUSES.map((s) => <option key={s} value={s}>{label(s)}</option>)}
          </select>
        </li>
      ))}
    </ul>
  );
}

function JobForm({ companies, job, onDone, onCancel }) {
  const toast = useToast();
  const blank = { title: "", description: "", location: "", job_type: "full_time", salary_min: "", salary_max: "", company_id: companies[0]?.id ?? "" };
  const [f, setF] = useState(job ? { ...blank, ...job, salary_min: job.salary_min ?? "", salary_max: job.salary_max ?? "" } : blank);
  const [error, setError] = useState("");
  const num = (v) => (v === "" || v == null ? null : Number(v));
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const body = { title: f.title, description: f.description, location: f.location, job_type: f.job_type, salary_min: num(f.salary_min), salary_max: num(f.salary_max) };
    try {
      if (job) await api(`/jobs/${job.id}`, { method: "PUT", body });
      else await api("/jobs", { method: "POST", body: { ...body, company_id: Number(f.company_id) } });
      toast(job ? "Job updated" : "Job published");
      onDone();
    } catch (err) { setError(err.message); }
  };

  if (!companies.length) return <Empty title="Add a company first">Jobs belong to a company. Create one in the Companies tab.</Empty>;
  return (
    <form onSubmit={submit} className="stack form-wide">
      <h2 className="section-title flush">{job ? "Edit job" : "Post a job"}</h2>
      {!job && (
        <label>Company
          <select value={f.company_id} onChange={set("company_id")}>{companies.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        </label>
      )}
      <label>Job title<input required value={f.title} onChange={set("title")} /></label>
      <div className="two">
        <label>Location<input required value={f.location} onChange={set("location")} /></label>
        <label>Type<select value={f.job_type} onChange={set("job_type")}>{TYPES.map((t) => <option key={t} value={t}>{label(t)}</option>)}</select></label>
      </div>
      <div className="two">
        <label>Min salary (₹ / year)<input type="number" min="0" value={f.salary_min} onChange={set("salary_min")} /></label>
        <label>Max salary (₹ / year)<input type="number" min="0" value={f.salary_max} onChange={set("salary_max")} /></label>
      </div>
      <label>Description<textarea required rows="8" value={f.description} onChange={set("description")} /></label>
      {error && <p className="error">{error}</p>}
      <div className="actions">
        <button className="btn">{job ? "Save changes" : "Publish job"}</button>
        {job && <button type="button" className="btn ghost" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}

function Companies({ companies, reload }) {
  const toast = useToast();
  const [f, setF] = useState({ name: "", location: "", website: "", description: "" });
  const [error, setError] = useState("");
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const add = async (e) => {
    e.preventDefault();
    try {
      await api("/companies", { method: "POST", body: f });
      setF({ name: "", location: "", website: "", description: "" });
      setError("");
      toast("Company added");
      reload();
    } catch (err) { setError(err.message); }
  };
  const remove = async (c) => {
    if (!window.confirm(`Delete ${c.name}? Its jobs and applications will be deleted too.`)) return;
    await api(`/companies/${c.id}`, { method: "DELETE" });
    toast("Company deleted");
    reload();
  };

  return (
    <div className="cols narrow-right">
      <div>
        {companies.length === 0 && <Empty title="No companies yet">Add your first company to start posting.</Empty>}
        <ul className="jobs">
          {companies.map((c) => (
            <li key={c.id} className="job">
              <Link to={`/companies/${c.id}`} className="job-main">
                <Monogram name={c.name} />
                <div><h3>{c.name}</h3><p className="muted">{c.location || "No location"}</p></div>
              </Link>
              <button className="btn ghost small danger" onClick={() => remove(c)}>Delete</button>
            </li>
          ))}
        </ul>
      </div>
      <form onSubmit={add} className="panel stack">
        <h2>Add a company</h2>
        <label>Name<input required value={f.name} onChange={set("name")} /></label>
        <label>Location<input value={f.location} onChange={set("location")} /></label>
        <label>Website<input value={f.website} onChange={set("website")} placeholder="https://" /></label>
        <label>About<textarea rows="3" value={f.description} onChange={set("description")} /></label>
        {error && <p className="error">{error}</p>}
        <button className="btn">Save company</button>
      </form>
    </div>
  );
}

export default function Dashboard() {
  const toast = useToast();
  const [tab, setTab] = useState("jobs");
  const [companies, setCompanies] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [open, setOpen] = useState(null);
  const [editing, setEditing] = useState(null);

  const load = () => {
    api("/companies/mine").then(setCompanies);
    api("/jobs/mine").then(setJobs);
  };
  useEffect(load, []);

  const toggle = async (j) => {
    await api(`/jobs/${j.id}`, { method: "PUT", body: { is_active: !j.is_active } });
    toast(j.is_active ? "Job closed" : "Job reopened");
    load();
  };
  const remove = async (j) => {
    if (!window.confirm(`Delete “${j.title}” and its applications?`)) return;
    await api(`/jobs/${j.id}`, { method: "DELETE" });
    toast("Job deleted");
    load();
  };
  const finished = () => { setEditing(null); setTab("jobs"); load(); };

  const openCount = jobs.filter((j) => j.is_active).length;
  const applicants = jobs.reduce((n, j) => n + j.applications_count, 0);
  const TABS = [["jobs", "Jobs"], ["form", editing ? "Edit job" : "Post a job"], ["companies", "Companies"]];

  return (
    <>
      <h1 className="page-title">Dashboard</h1>
      <p className="muted stats">{openCount} open · {jobs.length - openCount} closed · {applicants} {applicants === 1 ? "applicant" : "applicants"}</p>

      <div className="tabs" role="tablist">
        {TABS.map(([k, t]) => (
          <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? "on" : ""} onClick={() => { if (k !== "form") setEditing(null); setTab(k); }}>{t}</button>
        ))}
      </div>

      {tab === "jobs" && (
        <>
          {jobs.length === 0 && <Empty title="No jobs posted">Publish your first role from the “Post a job” tab.</Empty>}
          <ul className="jobs">
            {jobs.map((j) => (
              <li key={j.id} className="job block">
                <div className="job-row">
                  <Link to={`/jobs/${j.id}`} className="job-main">
                    <Monogram name={j.company.name} />
                    <div>
                      <h3>{j.title}</h3>
                      <p className="muted">{j.company.name} · {j.location} · {j.is_active ? "Open" : "Closed"}</p>
                    </div>
                  </Link>
                  <div className="job-side">
                    <button className="btn ghost small" onClick={() => setOpen(open === j.id ? null : j.id)}>
                      {j.applications_count} {j.applications_count === 1 ? "applicant" : "applicants"}
                    </button>
                    <button className="btn ghost small" onClick={() => { setEditing(j); setTab("form"); }}>Edit</button>
                    <button className="btn ghost small" onClick={() => toggle(j)}>{j.is_active ? "Close" : "Reopen"}</button>
                    <button className="btn ghost small danger" onClick={() => remove(j)}>Delete</button>
                  </div>
                </div>
                {open === j.id && <Applicants jobId={j.id} />}
              </li>
            ))}
          </ul>
        </>
      )}
      {tab === "form" && <JobForm key={editing?.id ?? "new"} companies={companies} job={editing} onDone={finished} onCancel={finished} />}
      {tab === "companies" && <Companies companies={companies} reload={load} />}
    </>
  );
}
