import axios from "axios";

const API_URL = "https://remotive.com/api/remote-jobs";

export async function fetchJobs({ search = "", limit = 30 } = {}) {
  const params = { limit };
  if (search) params.search = search;
  const { data } = await axios.get(API_URL, { params });
  return data.jobs || [];
}

export async function fetchJobById(id) {
  // Remotive doesn't have a single-job endpoint; pull from list and find.
  const { data } = await axios.get(API_URL, { params: { limit: 100 } });
  const job = (data.jobs || []).find((j) => String(j.id) === String(id));
  return job || null;
}
