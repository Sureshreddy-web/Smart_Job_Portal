import { useEffect, useRef, useState } from "react";
import { getResume, saveResume, formatBytes } from "@/lib/resume.js";

export default function ApplyModal({ open, job, user, onClose, onSubmit }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [coverNote, setCoverNote] = useState("");
  const [resume, setResume] = useState(null);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const fileRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    setName(user?.name || "");
    setEmail(user?.email || "");
    setPhone("+91 ");
    setCoverNote("");
    setResume(getResume());
    setError("");
    setSubmitting(false);
  }, [open, user]);

  if (!open || !job) return null;

  const onPickResume = async (e) => {
    setError("");
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const saved = await saveResume(file);
      setResume(saved);
    } catch (err) {
      setError(err.message);
    } finally {
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const validate = () => {
    if (!name.trim()) return "Please enter your full name.";
    if (!/^\S+@\S+\.\S+$/.test(email)) return "Please enter a valid email address.";
    if (!/^\+91[\s-]?\d{10}$/.test(phone.replace(/\s+/g, " ").trim())) {
      return "Phone number must start with +91 and be followed by a 10-digit Indian number.";
    }
    if (!resume) return "Please upload your resume (PDF or Word, max 2 MB).";
    return "";
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const v = validate();
    if (v) { setError(v); return; }
    setSubmitting(true);
    onSubmit({ name: name.trim(), email: email.trim(), phone: phone.trim(), coverNote: coverNote.trim(), resume });
  };

  return (
    <>
      <div className="modal fade show d-block" tabIndex="-1" role="dialog" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
        <div className="modal-dialog modal-dialog-centered modal-lg modal-dialog-scrollable">
          <div className="modal-content rounded-4 border-0 shadow">
            <div className="modal-header border-0 pb-0">
              <div>
                <h5 className="modal-title fw-bold mb-1">Apply for this role</h5>
                <div className="text-secondary small">{job.title} · {job.company_name}</div>
              </div>
              <button type="button" className="btn-close" aria-label="Close" onClick={onClose}></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body pt-3">
                {error && <div className="alert alert-danger py-2">{error}</div>}

                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label">Full name <span className="text-danger">*</span></label>
                    <input className="form-control" value={name} onChange={(e) => setName(e.target.value)} placeholder="Jane Doe" required />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Email <span className="text-danger">*</span></label>
                    <input type="email" className="form-control" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="jane@example.com" required />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Phone number <span className="text-danger">*</span></label>
                    <div className="input-group">
                      <span className="input-group-text">+91</span>
                      <input
                        type="tel"
                        className="form-control"
                        value={phone.replace(/^\+91\s?/, "")}
                        onChange={(e) => {
                          const digits = e.target.value.replace(/\D/g, "").slice(0, 10);
                          setPhone(`+91 ${digits}`);
                        }}
                        placeholder="98765 43210"
                        maxLength={10}
                        required
                      />
                    </div>
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Resume <span className="text-danger">*</span></label>
                    {resume ? (
                      <div className="border rounded-3 p-2 d-flex align-items-center gap-2 bg-light">
                        <span style={{ fontSize: "1.25rem" }}>📄</span>
                        <div className="flex-grow-1 text-truncate">
                          <div className="small fw-semibold text-truncate">{resume.name}</div>
                          <div className="text-secondary" style={{ fontSize: ".75rem" }}>{formatBytes(resume.size)}</div>
                        </div>
                        <label className="btn btn-sm btn-outline-secondary mb-0">
                          Replace
                          <input ref={fileRef} type="file" hidden accept=".pdf,.doc,.docx" onChange={onPickResume} />
                        </label>
                      </div>
                    ) : (
                      <label className="btn btn-outline-primary w-100 mb-0">
                        Upload resume (PDF / DOC, ≤ 2 MB)
                        <input ref={fileRef} type="file" hidden accept=".pdf,.doc,.docx" onChange={onPickResume} />
                      </label>
                    )}
                  </div>
                  <div className="col-12">
                    <label className="form-label">Cover note <span className="text-secondary small">(optional)</span></label>
                    <textarea
                      className="form-control"
                      rows={3}
                      value={coverNote}
                      onChange={(e) => setCoverNote(e.target.value)}
                      placeholder="Tell the hiring team why you're a great fit..."
                    />
                  </div>
                </div>

                <p className="text-secondary small mt-3 mb-0">
                  Your details are saved locally to your browser only. No data is sent to a server.
                </p>
              </div>
              <div className="modal-footer border-0 pt-0">
                <button type="button" className="btn btn-light" onClick={onClose} disabled={submitting}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? "Submitting..." : "Submit application"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
      <div className="modal-backdrop fade show"></div>
    </>
  );
}
