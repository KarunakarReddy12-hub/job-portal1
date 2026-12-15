import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, label } from "../api";

export default function MyApplications() {
  const [apps, setApps] = useState(null);

  const load = () => api("/applications/mine").then(setApps);
  useEffect(() => { load(); }, []);

  const withdraw = async (id) => {
    if (!window.confirm("Withdraw this application?")) return;
    await api(`/applications/${id}`, { method: "DELETE" });
    load();
  };

  if (!apps) return <p className="muted">Loading…</p>;
  return (
    <>
      <h1>My applications</h1>
      {apps.length === 0 && <p className="muted">You haven’t applied to anything yet. <Link to="/">Browse jobs</Link></p>}
      <ul className="list">
        {apps.map((a) => (
          <li key={a.id} className="row">
            <div>
              <Link to={`/jobs/${a.job.id}`}><h3>{a.job.title}</h3></Link>
              <p className="muted">{a.job.company.name} · applied {new Date(a.created_at).toLocaleDateString()}</p>
            </div>
            <div className="row-meta">
              <span className={`status ${a.status}`}>{label(a.status)}</span>
              <button className="btn ghost small" onClick={() => withdraw(a.id)}>Withdraw</button>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
