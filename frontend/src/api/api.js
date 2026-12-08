const raw = import.meta.env.VITE_API_URL || 'http://localhost:5000'
export const API = raw.replace(/\/+$/, '').replace(/\/api$/, '')

function authHeaders() {
  const token = localStorage.getItem('token')
  return token ? { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` } : { 'Content-Type': 'application/json' }
}

export async function apiGet(path) {
  const res = await fetch(`${API}${path}`, { headers: authHeaders() })
  return res.json()
}

export async function apiPost(path, body) {
  const res = await fetch(`${API}${path}`, { method: 'POST', headers: authHeaders(), body: JSON.stringify(body) })
  return res.json()
}

export async function apiPut(path, body) {
  const res = await fetch(`${API}${path}`, { method: 'PUT', headers: authHeaders(), body: JSON.stringify(body) })
  return res.json()
}

export default API