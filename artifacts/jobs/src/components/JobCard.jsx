import { Link } from "react-router-dom";

export default function JobCard({ job }) {
  return (
    <div className="card job-card h-100 shadow-sm">
      <div className="card-body d-flex flex-column">
        <div className="d-flex align-items-start gap-3 mb-3">
          {job.company_logo ? (
            <img
              src={job.company_logo}
              alt={job.company_name}
              width={48}
              height={48}
              className="rounded border"
              style={{ objectFit: "contain", background: "#fff" }}
              onError={(e) => { e.currentTarget.style.display = "none"; }}
            />
          ) : (
            <div className="brand-logo" />
          )}
          <div className="flex-grow-1">
            <h5 className="card-title mb-1">{job.title}</h5>
            <div className="text-secondary small">{job.company_name}</div>
          </div>
        </div>
        <div className="d-flex flex-wrap gap-2 mb-3">
          {job.job_type && <span className="badge text-bg-primary-subtle text-primary-emphasis">{job.job_type}</span>}
          {job.candidate_required_location && (
            <span className="badge text-bg-light border text-secondary">📍 {job.candidate_required_location}</span>
          )}
          {job.category && <span className="badge text-bg-light border text-secondary">{job.category}</span>}
        </div>
        <div className="mt-auto d-flex justify-content-between align-items-center">
          <small className="text-secondary">
            {job.publication_date ? new Date(job.publication_date).toLocaleDateString() : ""}
          </small>
          <Link to={`/jobs/${job.id}`} className="btn btn-primary btn-sm">View Details</Link>
        </div>
      </div>
    </div>
  );
}
