const KEY = "jobportal:appliedJobs";

export function getApplied() {
  try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; }
}

export function isApplied(jobId) {
  return getApplied().some((j) => String(j.id) === String(jobId));
}

export function applyToJob(job, applicant = {}) {
  const list = getApplied();
  if (list.some((j) => String(j.id) === String(job.id))) {
    return { added: false, message: "You have already applied to this job." };
  }
  list.push({
    id: job.id,
    title: job.title,
    company_name: job.company_name,
    company_logo: job.company_logo,
    candidate_required_location: job.candidate_required_location,
    job_type: job.job_type,
    salary: job.salary,
    url: job.url,
    appliedAt: new Date().toISOString(),
    applicant: {
      name: applicant.name || "",
      email: applicant.email || "",
      phone: applicant.phone || "",
      coverNote: applicant.coverNote || "",
      resume: applicant.resume
        ? { name: applicant.resume.name, size: applicant.resume.size, type: applicant.resume.type }
        : null,
    },
  });
  localStorage.setItem(KEY, JSON.stringify(list));
  return { added: true, message: "Application submitted successfully!" };
}

export function removeApplication(jobId) {
  const list = getApplied().filter((j) => String(j.id) !== String(jobId));
  localStorage.setItem(KEY, JSON.stringify(list));
}
