const BASE = import.meta.env.VITE_API_BASE || 'http://localhost:8000';
let token = localStorage.getItem('tinyemr_token') || null;
export function setToken(t){ token = t; if(t) localStorage.setItem('tinyemr_token', t); else localStorage.removeItem('tinyemr_token'); }
async function http(path, opts={}){
  const headers = { 'Content-Type': 'application/json', ...(opts.headers||{}) };
  if (token) headers['Authorization'] = 'Bearer ' + token;
  const res = await fetch(BASE + path, { headers, ...opts });
  if(!res.ok){
    const text = await res.text().catch(()=>'');
    throw new Error(`HTTP ${res.status}: ${text}`);
  }
  if (res.status === 204) return null;
  return res.json();
}
export const api = {
  login: (email, password) => http('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  listPatients: () => http('/patients'),
  createPatient: (payload) => http('/patients', { method: 'POST', body: JSON.stringify(payload) }),
  getPatient: (id) => http(`/patients/${id}`),
  updatePatient: (id, payload) => http(`/patients/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  listVisitsByPatient: (id) => http(`/visits/by-patient/${id}`),
  createVisit: (payload) => http('/visits', { method: 'POST', body: JSON.stringify(payload) }),
};