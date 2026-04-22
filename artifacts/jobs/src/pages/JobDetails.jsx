import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { fetchJobById } from "@/api/jobs.js";
import Spinner from "@/components/Spinner.jsx";
import { applyToJob, isApplied } from "@/lib/applications.js";
import { useAuth } from "@/context/AuthContext.jsx";
import CompanyLogo from "@/components/CompanyLogo.jsx";
import ApplyModal from "@/components/ApplyModal.jsx";

export default function JobDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [messageKind, setMessageKind] = useState("success");
  const [alreadyApplied, setAlreadyApplied] = useState(false);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true); setError("");
    fetchJobById(id)
      .then((j) => {
        if (cancelled) return;
        if (!j) setError("Job not found.");
        setJob(j);
        setAlreadyApplied(isApplied(id));
      })
      .catch(() => { if (!cancelled) setError("Could not load job details."); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [id]);

  const handleApply = () => {
    if (!user) {
      setMessageKind("info");
      setMessage("Please log in to apply for this job.");
      return;
    }
    setMessage("");
    setShowModal(true);
  };

  const handleSubmitApplication = (applicant) => {
    const res = applyToJob(job, applicant);
    setMessageKind(res.added ? "success" : "warning");
    setMessage(res.message);
    setAlreadyApplied(true);
    setShowModal(false);
  };

  if (loading) return <Spinner label="Loading job..." />;
  if (error) return (
    <div className="container py-4">
      <div className="alert alert-danger">{error}</div>
      <Link to="/" className="btn btn-outline-secondary">← Back to jobs</Link>
    </div>
  );
  if (!job) return null;

  return (
    <div className="container py-4">
      <Link to="/" className="text-decoration-none small">← Back to jobs</Link>

      <div className="card border-0 shadow-sm rounded-4 mt-3">
        <div className="card-body p-4 p-md-5">
          <div className="d-flex flex-column flex-md-row gap-4 align-items-start mb-4">
            <CompanyLogo src={job.company_logo} name={job.company_name} size={72} />
            <div className="flex-grow-1">
              <h2 className="fw-bold mb-1">{job.title}</h2>
              <div className="text-secondary mb-2">{job.company_name}</div>
              <div className="d-flex flex-wrap gap-2">
                {job.job_type && <span className="badge text-bg-primary-subtle text-primary-emphasis">{job.job_type}</span>}
                {job.candidate_required_location && (
                  <span className="badge text-bg-light border text-secondary">📍 {job.candidate_required_location}</span>
                )}
                {job.category && <span className="badge text-bg-light border text-secondary">{job.category}</span>}
                {job.salary && <span className="badge text-bg-success-subtle text-success-emphasis">💰 {job.salary.replace(/US\$|USD|\$/gi, "₹")}</span>}
              </div>
            </div>
            <div>
              <button
                className="btn btn-primary btn-lg"
                onClick={handleApply}
                disabled={alreadyApplied}
              >
                {alreadyApplied ? "✓ Applied" : "Apply now"}
              </button>
            </div>
          </div>

          {message && (
            <div className={`alert alert-${messageKind} d-flex justify-content-between align-items-center`}>
              <span>{message}</span>
              {messageKind === "success" && (
                <Link to="/dashboard" className="btn btn-sm btn-outline-success">View dashboard →</Link>
              )}
            </div>
          )}

          <hr className="my-4" />

          <h5 className="fw-semibold mb-3">Job description</h5>
          <div
            className="job-description"
            dangerouslySetInnerHTML={{ __html: (job.description || "").replace(/US\$|USD|\$/gi, "₹") }}
          />
        </div>
      </div>

      <ApplyModal
        open={showModal}
        job={job}
        user={user}
        onClose={() => setShowModal(false)}
        onSubmit={handleSubmitApplication}
      />
    </div>
  );
}
