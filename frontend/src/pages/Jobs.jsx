import { useEffect, useState } from "react";
import { api, label } from "../api";
import { Empty, JobRow } from "../components.jsx";

const TYPES = ["", "full_time", "remote", "part_time", "contract", "internship"];
const PAGE = 10;

export default function Jobs() {
  const [f, setF] = useState({ q: "", location: "", job_type: "", sort: "newest" });
  const [data, setData] = useState({ total: 0, items: [] });
  const [skip, setSkip] = useState(0);
  const [state, setState] = useState("loading");

  useEffect(() => {
    const t = setTimeout(() => {
      const params = new URLSearchParams({ skip, limit: PAGE, sort: f.sort });
      ["q", "location", "job_type"].forEach((k) => f[k] && params.set(k, f[k]));
      setState("loading");
      api(`/jobs?${params}`).then((d) => { setData(d); setState("ready"); }).catch(() => setState("error"));
    }, 250);
    return () => clearTimeout(t);
  }, [f, skip]);

  const update = (patch) => { setSkip(0); setF({ ...f, ...patch }); };

  return (
    <>
      <section className="hero">
        <h1>Jobs worth<br />applying to.</h1>
        <p className="muted lead">Browse open roles from teams that are hiring now.</p>
        <div className="searchbar">
          <input placeholder="Title, skill or company" value={f.q} onChange={(e) => update({ q: e.target.value })} aria-label="Search jobs" />
          <input placeholder="Location" value={f.location} onChange={(e) => update({ location: e.target.value })} aria-label="Location" />
        </div>
        <div className="pills" role="group" aria-label="Job type">
          {TYPES.map((t) => (
            <button key={t} className={`pill ${f.job_type === t ? "on" : ""}`} onClick={() => update({ job_type: t })}>
              {t ? label(t) : "All"}
            </button>
          ))}
        </div>
      </section>

      <div className="list-head">
        <span className="muted small">{state === "ready" ? `${data.total} open ${data.total === 1 ? "role" : "roles"}` : "\u00A0"}</span>
        <label className="sort">
          <span className="sr">Sort by</span>
          <select value={f.sort} onChange={(e) => update({ sort: e.target.value })}>
            <option value="newest">Newest first</option>
            <option value="salary">Highest salary</option>
          </select>
        </label>
      </div>

      {state === "error" && <p className="error">Couldn’t reach the server. Check that the API is running on port 8000.</p>}
      {state === "ready" && data.items.length === 0 && <Empty title="No matching jobs">Try a broader search or clear the filters.</Empty>}

      <ul className="jobs">{data.items.map((j) => <JobRow key={j.id} job={j} />)}</ul>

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
