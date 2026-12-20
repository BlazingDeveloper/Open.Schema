const request = async (path, options) => {
  let res;
  try {
    res = await fetch(`/v1${path}`, options);
  } catch {
    throw new Error("Can't reach the API. Is the backend running?");
  }
  const body = await res.json().catch(() => null);
  if (!res.ok) {
    const detail = body?.detail;
    const message = Array.isArray(detail) ? detail.map((d) => d.msg).join('. ') : detail;
    throw new Error(message || "Can't reach the API. Is the backend running?");
  }
  return body;
};

export const getExamples = () => request('/examples').then((r) => r.examples);
export const listJobs = () => request('/jobs').then((r) => r.jobs);
export const getJob = (id) => request(`/jobs/${id}`);
export const csvUrl = (id) => `/v1/jobs/${id}/csv`;
export const startJob = (body) =>
  request('/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

export const isFinished = (job) => job.status === 'SUCCESS' || job.status === 'FAILED';
