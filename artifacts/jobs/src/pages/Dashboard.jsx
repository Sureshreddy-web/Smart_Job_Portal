import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getApplied, removeApplication } from "@/lib/applications.js";
import { useAuth } from "@/context/AuthContext.jsx";
import ResumeUpload from "@/components/ResumeUpload.jsx";

export default function Dashboard() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);

  const refresh = () => setJobs(getApplied());

  useEffect(() => { refresh(); }, []);

  const onRemove = (id) => {
    if (!confirm("Remove this application?")) return;
    removeApplication(id);
    refresh();
  };

  return (
    <div className="container py-4">
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-2">
        <div>
          <h1 className="fw-bold mb-1">Your applications</h1>
          <p className="text-secondary mb-0">Welcome back, {user?.name}. You have {jobs.length} active application{jobs.length === 1 ? "" : "s"}.</p>
        </div>
        <Link to="/" className="btn btn-outline-primary">+ Browse more jobs</Link>
      </div>

      <ResumeUpload />

      {jobs.length === 0 ? (
        <div className="empty-state">
          <div className="mb-3" style={{ fontSize: "2rem" }}>📋</div>
          <h5 className="mb-2">No applications yet</h5>
          <p className="mb-3">Find a role you like and tap "Apply now" on the details page.</p>
          <Link to="/" className="btn btn-primary">Browse jobs</Link>
        </div>
      ) : (
        <div className="card border-0 shadow-sm rounded-4">
          <div className="table-responsive">
            <table className="table align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th className="ps-4">Job</th>
                  <th>Company</th>
                  <th>Type</th>
                  <th>Location</th>
                  <th>Applied</th>
                  <th className="text-end pe-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {jobs.map((j) => (
                  <tr key={j.id}>
                    <td className="ps-4">
                      <Link to={`/jobs/${j.id}`} className="fw-semibold text-decoration-none">{j.title}</Link>
                    </td>
                    <td className="text-secondary">{j.company_name}</td>
                    <td>{j.job_type && <span className="badge text-bg-light border">{j.job_type}</span>}</td>
                    <td className="text-secondary small">{j.candidate_required_location || "—"}</td>
                    <td className="text-secondary small">{new Date(j.appliedAt).toLocaleDateString()}</td>
                    <td className="text-end pe-4">
                      <button onClick={() => onRemove(j.id)} className="btn btn-sm btn-outline-danger">Remove</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
