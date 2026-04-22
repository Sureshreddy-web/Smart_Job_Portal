import axios from "axios";

const REMOTIVE_URL = "https://remotive.com/api/remote-jobs";
const ARBEITNOW_URL = "https://www.arbeitnow.com/api/job-board-api";

let cache = [];

function normalizeRemotive(j) {
  return {
    id: `rem-${j.id}`,
    source: "remotive",
    title: j.title,
    company_name: j.company_name,
    company_logo: j.company_logo || null,
    category: j.category || "",
    job_type: j.job_type || "",
    candidate_required_location: j.candidate_required_location || "Remote",
    salary: j.salary || "",
    publication_date: j.publication_date || null,
    description: j.description || "",
    url: j.url || "",
  };
}

function normalizeArbeitnow(j) {
  return {
    id: `arb-${j.slug}`,
    source: "arbeitnow",
    title: j.title,
    company_name: j.company_name,
    company_logo: null,
    category: (j.tags && j.tags[0]) || (j.job_types && j.job_types[0]) || (j.remote ? "Remote" : "On-site"),
    job_type: (j.job_types && j.job_types[0]) || "full_time",
    candidate_required_location: j.location || (j.remote ? "Remote" : ""),
    salary: "",
    publication_date: j.created_at ? new Date(j.created_at * 1000).toISOString() : null,
    description: j.description || "",
    url: j.url || "",
  };
}

export async function fetchJobs({ search = "" } = {}) {
  const [remRes, arbRes] = await Promise.allSettled([
    axios.get(REMOTIVE_URL, { params: { limit: 100 } }),
    axios.get(ARBEITNOW_URL),
  ]);

  const remJobs = remRes.status === "fulfilled" ? (remRes.value.data?.jobs || []).map(normalizeRemotive) : [];
  const arbJobs = arbRes.status === "fulfilled" ? (arbRes.value.data?.data || []).map(normalizeArbeitnow) : [];

  let combined = [...remJobs, ...arbJobs];
  if (search) {
    const q = search.toLowerCase();
    combined = combined.filter((j) => j.title?.toLowerCase().includes(q) || j.company_name?.toLowerCase().includes(q));
  }

  cache = combined;
  return combined;
}

export async function fetchJobById(id) {
  if (!cache.length) await fetchJobs();
  return cache.find((j) => String(j.id) === String(id)) || null;
}
