import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, label, salaryRange } from "../api";

const TYPES = ["full_time", "part_time", "contract", "internship", "remote"];
const PAGE = 10;

export default function Jobs() {
  const [filters, setFilters] = useState({ q: "", location: "", job_type: "" });
  const [data, setData] = useState({ total: 0, items: [] });
  const [skip, setSkip] = useState(0);
  const [state, setState] = useState("loading");

  useEffect(() => {
    const t = setTimeout(() => {
      const params = new URLSearchParams({ skip, limit: PAGE });
      Object.entries(filters).forEach(([k, v]) => v && params.set(k, v));
      setState("loading");
      api(`/jobs?${params}`)
        .then((d) => { setData(d); setState("ready"); })
        .catch(() => setState("error"));
    }, 250);
    return () => clearTimeout(t);
  }, [filters, skip]);

  const set = (k) => (e) => { setSkip(0); setFilters({ ...filters, [k]: e.target.value }); };

  return (
    <>
      <section className="hero">
        <h1>Find work you’d want to show up for.</h1>
        <div className="filters">
          <input placeholder="Job title, skill or company" value={filters.q} onChange={set("q")} aria-label="Search jobs" />
          <input placeholder="Location" value={filters.location} onChange={set("location")} aria-label="Location" />
          <select value={filters.job_type} onChange={set("job_type")} aria-label="Job type">
            <option value="">Any type</option>
            {TYPES.map((t) => <option key={t} value={t}>{label(t)}</option>)}
          </select>
        </div>
      </section>

      {state === "error" && <p className="error">Couldn’t reach the server. Check that the API is running on port 8000.</p>}
      {state === "ready" && data.items.length === 0 && <p className="muted">No jobs match these filters. Try a broader search.</p>}

      <ul className="list">
        {data.items.map((j) => (
          <li key={j.id}>
            <Link to={`/jobs/${j.id}`} className="row">
              <div>
                <h3>{j.title}</h3>
                <p className="muted">{j.company.name} · {j.location}</p>
              </div>
              <div className="row-meta">
                <span className="tag">{label(j.job_type)}</span>
                {salaryRange(j) && <span className="muted small">{salaryRange(j)}</span>}
              </div>
            </Link>
          </li>
        ))}
      </ul>

      {data.total > PAGE && (
        <div className="pager">
          <button className="btn ghost" disabled={skip === 0} onClick={() => setSkip(skip - PAGE)}>Previous</button>
          <span className="muted small">{skip + 1}–{Math.min(skip + PAGE, data.total)} of {data.total}</span>
          <button className="btn ghost" disabled={skip + PAGE >= data.total} onClick={() => setSkip(skip + PAGE)}>Next</button>
        </div>
      )}
    </>
  );
}
