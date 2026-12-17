import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import { Empty, JobRow } from "../components.jsx";
import { useSaved } from "../saved.jsx";

export default function Saved() {
  const { ids } = useSaved();
  const [jobs, setJobs] = useState(null);
  useEffect(() => { api("/saved").then(setJobs); }, []);
  // un-saving removes the row straight away
  const visible = jobs?.filter((j) => ids.has(j.id));

  return (
    <>
      <h1 className="page-title">Saved jobs</h1>
      {!jobs && <p className="muted">Loading…</p>}
      {visible?.length === 0 && <Empty title="Nothing saved yet">Tap the bookmark on any job to keep it here. <Link to="/">Browse jobs</Link></Empty>}
      <ul className="jobs">{visible?.map((j) => <JobRow key={j.id} job={j} />)}</ul>
    </>
  );
}
