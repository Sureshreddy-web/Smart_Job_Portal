import { useEffect, useState } from "react";
import { fetchJobs } from "@/api/jobs.js";
import JobCard from "@/components/JobCard.jsx";
import Spinner from "@/components/Spinner.jsx";

export default function Home() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    let cancelled = false;
    setLoading(true); setError("");
    fetchJobs({ limit: 30 })
      .then((data) => { if (!cancelled) setJobs(data); })
      .catch(() => { if (!cancelled) setError("Could not load jobs. Please try again later."); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const filtered = jobs.filter((j) =>
    j.title?.toLowerCase().includes(search.toLowerCase().trim())
  );

  return (
    <div className="container py-4">
      <div className="bg-white border rounded-4 p-4 p-md-5 mb-4 shadow-sm">
        <h1 className="fw-bold mb-2">Find your next role</h1>
        <p className="text-secondary mb-4">
          Browse remote opportunities from companies hiring right now.
        </p>
        <div className="input-group input-group-lg">
          <span className="input-group-text bg-white border-end-0">🔍</span>
          <input
            type="search"
            className="form-control border-start-0"
            placeholder="Search jobs by title (e.g. 'engineer', 'designer')"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {loading && <Spinner label="Loading jobs..." />}
      {error && <div className="alert alert-danger">{error}</div>}

      {!loading && !error && (
        <>
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="mb-0">{filtered.length} job{filtered.length === 1 ? "" : "s"}</h5>
          </div>
          {filtered.length === 0 ? (
            <div className="empty-state">No jobs match your search.</div>
          ) : (
            <div className="row g-3">
              {filtered.map((job) => (
                <div className="col-12 col-md-6 col-lg-4" key={job.id}>
                  <JobCard job={job} />
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
