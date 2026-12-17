import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ago, api, label } from "../api";
import { Empty, Monogram } from "../components.jsx";
import { useToast } from "../toast.jsx";

const STEPS = ["applied", "reviewing", "shortlisted", "hired"];

function Progress({ status }) {
  if (status === "rejected") return <span className="status rejected">Rejected</span>;
  const at = STEPS.indexOf(status);
  return (
    <div className="progress" aria-label={`Status: ${label(status)}`}>
      {STEPS.map((s, i) => <span key={s} className={i <= at ? "done" : ""} title={label(s)} />)}
      <span className="status">{label(status)}</span>
    </div>
  );
}

export default function MyApplications() {
  const toast = useToast();
  const [apps, setApps] = useState(null);
  const load = () => api("/applications/mine").then(setApps);
  useEffect(() => { load(); }, []);

  const withdraw = async (id) => {
    if (!window.confirm("Withdraw this application?")) return;
    await api(`/applications/${id}`, { method: "DELETE" });
    toast("Application withdrawn");
    load();
  };

  return (
    <>
      <h1 className="page-title">Applications</h1>
      {!apps && <p className="muted">Loading…</p>}
      {apps?.length === 0 && <Empty title="No applications yet">When you apply, you’ll track progress here. <Link to="/">Browse jobs</Link></Empty>}
      <ul className="jobs">
        {apps?.map((a) => (
          <li key={a.id} className="job">
            <Link to={`/jobs/${a.job.id}`} className="job-main">
              <Monogram name={a.job.company.name} />
              <div>
                <h3>{a.job.title}</h3>
                <p className="muted">{a.job.company.name} · applied {ago(a.created_at)}</p>
              </div>
            </Link>
            <div className="job-side">
              <Progress status={a.status} />
              <button className="btn ghost small" onClick={() => withdraw(a.id)}>Withdraw</button>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
