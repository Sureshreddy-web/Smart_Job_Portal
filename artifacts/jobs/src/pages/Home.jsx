import { useEffect, useMemo, useState } from "react";
import { fetchJobs } from "@/api/jobs.js";
import JobCard from "@/components/JobCard.jsx";
import Spinner from "@/components/Spinner.jsx";

const QUICK_CATEGORIES = ["All", "Software Development", "Design", "Marketing", "Customer Service", "Sales", "Finance"];

export default function Home() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  useEffect(() => {
    let cancelled = false;
    setLoading(true); setError("");
    fetchJobs({ limit: 100 })
      .then((data) => { if (!cancelled) setJobs(data); })
      .catch(() => { if (!cancelled) setError("Could not load jobs. Please try again later."); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return jobs.filter((j) => {
      const titleMatch = !q || j.title?.toLowerCase().includes(q);
      const catMatch = category === "All" || j.category === category;
      return titleMatch && catMatch;
    });
  }, [jobs, search, category]);

  return (
    <div className="container py-4">
      <div
        className="rounded-4 p-4 p-md-5 mb-4 shadow-sm text-white"
        style={{ background: "linear-gradient(135deg, #4f46e5 0%, #7c3aed 60%, #ec4899 100%)" }}
      >
        <div className="row align-items-center g-4">
          <div className="col-md-7">
            <span className="badge bg-white bg-opacity-25 text-white mb-3">🚀 {jobs.length}+ open roles</span>
            <h1 className="fw-bold display-5 mb-2">Find your next remote job</h1>
            <p className="mb-4 opacity-75">
              Browse curated opportunities from companies hiring around the world — from engineering to design, marketing, and more.
            </p>
            <div className="input-group input-group-lg shadow-sm">
              <span className="input-group-text bg-white border-end-0">🔍</span>
              <input
                type="search"
                className="form-control border-start-0"
                placeholder="Search by title (e.g. 'engineer', 'designer')"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
          <div className="col-md-5 text-center d-none d-md-block">
            <div style={{ fontSize: "7rem", lineHeight: 1 }}>💼</div>
          </div>
        </div>
      </div>

      <div className="d-flex flex-wrap gap-2 mb-3">
        {QUICK_CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            className={`btn btn-sm rounded-pill ${category === c ? "btn-primary" : "btn-outline-secondary"}`}
            onClick={() => setCategory(c)}
          >
            {c}
          </button>
        ))}
      </div>

      {loading && <Spinner label="Loading jobs..." />}
      {error && <div className="alert alert-danger">{error}</div>}

      {!loading && !error && (
        <>
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="mb-0">{filtered.length} job{filtered.length === 1 ? "" : "s"}</h5>
            {(search || category !== "All") && (
              <button
                className="btn btn-link btn-sm text-decoration-none"
                onClick={() => { setSearch(""); setCategory("All"); }}
              >
                Clear filters
              </button>
            )}
          </div>
          {filtered.length === 0 ? (
            <div className="empty-state">No jobs match your filters.</div>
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
