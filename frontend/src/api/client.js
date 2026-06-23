const BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000';

function getToken() { return localStorage.getItem('access_token'); }

let logoutCb = null;

export function onAuthLogout(cb) {
  logoutCb = cb;
}

function clearAuth() {
  try {
    localStorage.removeItem('access_token');
    localStorage.removeItem('demo_data_seeded');
  } catch {}
  if (typeof logoutCb === 'function') {
    try { logoutCb(); } catch {}
  }
}

async function request(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...options.headers };
  const token = getToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(`${BASE}${path}`, { ...options, headers });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    let detail = 'Request failed';
    try { const j = JSON.parse(text); detail = j.detail || detail; } catch { detail = text || detail; }
    if (res.status === 401) {
      clearAuth();
      if (typeof window !== 'undefined') {
        window.location.href = '/login';
        return;
      }
      throw new Error('Session expired. Please sign in again.');
    }
    throw new Error(detail);
  }
  if (res.status === 204) return null;
  const contentType = res.headers.get('content-type') || '';
  if (contentType.includes('application/json')) return res.json();
  return res.text();
}

export const api = {
  login: (email, password) => request('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  register: (data) => request('/api/auth/register', { method: 'POST', body: JSON.stringify(data) }),
  me: () => request('/api/auth/me'),
  updateProfile: (data) => request('/api/auth/me', { method: 'PATCH', body: JSON.stringify(data) }),
  forgotPassword: (email) => request('/api/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) }),
  resetPassword: (token, newPassword) => request('/api/auth/reset-password', { method: 'POST', body: JSON.stringify({ token, new_password: newPassword }) }),

  getBattery: (limit = 48) => request(`/api/battery/?limit=${limit}`),
  addBattery: (data) => request('/api/battery/', { method: 'POST', body: JSON.stringify(data) }),
  bulkBattery: (data) => request('/api/battery/bulk', { method: 'POST', body: JSON.stringify(data) }),

  getEnergy: (limit = 30) => request(`/api/energy/?limit=${limit}`),
  addEnergy: (data) => request('/api/energy/', { method: 'POST', body: JSON.stringify(data) }),
  bulkEnergy: (data) => request('/api/energy/bulk', { method: 'POST', body: JSON.stringify(data) }),

  getPredictions: (limit = 20) => request(`/api/predictions/?limit=${limit}`),
  addPrediction: (data) => request('/api/predictions/', { method: 'POST', body: JSON.stringify(data) }),
  bulkPredictions: (data) => request('/api/predictions/bulk', { method: 'POST', body: JSON.stringify(data) }),

  getAlerts: () => request('/api/alerts/'),
  addAlert: (data) => request('/api/alerts/', { method: 'POST', body: JSON.stringify(data) }),
  markAlertRead: (id) => request(`/api/alerts/${id}/read`, { method: 'PATCH' }),
  clearAlerts: () => request('/api/alerts/clear', { method: 'DELETE' }),
  bulkAlerts: (data) => request('/api/alerts/bulk', { method: 'POST', body: JSON.stringify(data) }),

  getConfig: () => request('/api/config/'),
  updateConfig: (data) => request('/api/config/', { method: 'PUT', body: JSON.stringify(data) }),

  getUsers: () => request('/api/admin/users'),
  toggleRole: (id) => request(`/api/admin/users/${id}/role`, { method: 'PATCH' }),
  deleteUser: (id) => request(`/api/admin/users/${id}`, { method: 'DELETE' }),
  getAllAlerts: () => request('/api/admin/alerts'),
  getAdminStats: () => request('/api/admin/stats'),
  getWeather: () => request('/api/weather'),
  aiChat: (messages, model = 'llama-3.3-70b-versatile') => request('/api/ai/chat', { method: 'POST', body: JSON.stringify({ messages, model }) }),
};
