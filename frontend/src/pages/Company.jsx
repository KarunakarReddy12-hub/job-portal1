import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api";
import { Empty, JobRow, Monogram } from "../components.jsx";

export default function Company() {
  const { id } = useParams();
  const [company, setCompany] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api(`/companies/${id}`).then(setCompany).catch((e) => setError(e.message));
    api(`/jobs?company_id=${id}&limit=50`).then((d) => setJobs(d.items));
  }, [id]);

  if (error) return <p className="error">{error}</p>;
  if (!company) return <p className="muted">Loading…</p>;
  return (
    <>
      <Link to="/" className="back">← All jobs</Link>
      <header className="company-head">
        <Monogram name={company.name} size="lg" />
        <div>
          <h1 className="page-title">{company.name}</h1>
          <p className="muted">
            {company.location}
            {company.location && company.website && " · "}
            {company.website && <a href={company.website} target="_blank" rel="noreferrer">{company.website.replace(/^https?:\/\//, "")}</a>}
          </p>
        </div>
      </header>
      {company.description && <p className="prose">{company.description}</p>}
      <h2 className="section-title">Open roles</h2>
      {jobs.length === 0 ? <Empty title="No open roles">Check back soon.</Empty> : <ul className="jobs">{jobs.map((j) => <JobRow key={j.id} job={j} />)}</ul>}
    </>
  );
}
