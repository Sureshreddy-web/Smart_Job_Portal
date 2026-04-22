import { useEffect, useRef, useState } from "react";
import { getResume, saveResume, removeResume, formatBytes } from "@/lib/resume.js";

export default function ResumeUpload() {
  const [resume, setResume] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const inputRef = useRef(null);

  useEffect(() => { setResume(getResume()); }, []);

  const onFile = async (e) => {
    setError(""); setSuccess("");
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const saved = await saveResume(file);
      setResume(saved);
      setSuccess("Resume uploaded successfully.");
    } catch (err) {
      setError(err.message);
    } finally {
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const onRemove = () => {
    if (!confirm("Remove your saved resume?")) return;
    removeResume();
    setResume(null);
    setSuccess(""); setError("");
  };

  return (
    <div className="card border-0 shadow-sm rounded-4 mb-4">
      <div className="card-body p-4">
        <div className="d-flex align-items-start justify-content-between flex-wrap gap-3 mb-3">
          <div>
            <h5 className="fw-semibold mb-1">Resume</h5>
            <p className="text-secondary small mb-0">
              Upload a PDF or Word document (max 2 MB). It's saved locally to your browser.
            </p>
          </div>
          <div className="d-flex gap-2">
            <label className="btn btn-primary btn-sm mb-0">
              {resume ? "Replace resume" : "Upload resume"}
              <input
                ref={inputRef}
                type="file"
                accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                hidden
                onChange={onFile}
              />
            </label>
            {resume && (
              <button className="btn btn-outline-danger btn-sm" onClick={onRemove}>Remove</button>
            )}
          </div>
        </div>

        {error && <div className="alert alert-danger py-2 mb-2">{error}</div>}
        {success && <div className="alert alert-success py-2 mb-2">{success}</div>}

        {resume ? (
          <div className="border rounded-3 p-3 d-flex align-items-center gap-3 bg-light">
            <div style={{ fontSize: "1.75rem" }}>📄</div>
            <div className="flex-grow-1 text-truncate">
              <div className="fw-semibold text-truncate">{resume.name}</div>
              <div className="text-secondary small">
                {formatBytes(resume.size)} • Uploaded {new Date(resume.uploadedAt).toLocaleDateString()}
              </div>
            </div>
            <a href={resume.dataUrl} download={resume.name} className="btn btn-outline-secondary btn-sm">
              Download
            </a>
          </div>
        ) : (
          <div className="text-secondary small fst-italic">No resume uploaded yet.</div>
        )}
      </div>
    </div>
  );
}
