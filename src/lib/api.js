const API_BASE = (import.meta.env.VITE_API_BASE || '/backend/public').replace(/\/$/, '');
let csrfToken = '';

async function request(path, options = {}) {
  const headers = { Accept: 'application/json', ...(options.body ? { 'Content-Type': 'application/json' } : {}), ...options.headers };
  if (options.method && options.method !== 'GET') {
    if (!csrfToken) await csrf();
    headers['X-CSRF-Token'] = csrfToken;
  }
  const response = await fetch(`${API_BASE}/api/v1${path}`, {
    ...options, headers, credentials: 'include',
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 419) csrfToken = '';
    throw new Error(payload?.error?.message || `Permintaan gagal (${response.status})`);
  }
  return payload.data;
}

export async function csrf() {
  const response = await fetch(`${API_BASE}/api/v1/csrf`, { credentials: 'include' });
  const payload = await response.json();
  if (!response.ok) throw new Error(payload?.error?.message || 'Gagal memulai sesi aman.');
  csrfToken = payload.data.csrf_token;
  return csrfToken;
}
export const api = {
  health: () => request('/health'),
  register: async (data) => { await csrf(); return request('/auth/register', { method: 'POST', body: JSON.stringify(data) }); },
  login: async (data) => { await csrf(); const result = await request('/auth/login', { method: 'POST', body: JSON.stringify(data) }); csrfToken = result.csrf_token || csrfToken; return result; },
  me: () => request('/me'),
  logout: () => request('/auth/logout', { method: 'POST' }),
  adminOverview: () => request('/admin/overview'),
  adminInvitations: () => request('/admin/invitations'),
  adminTemplates: () => request('/admin/templates'),
  updateInvitation: (id, data) => request(`/admin/invitations/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  updateTemplate: (id, data) => request(`/admin/templates/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
};
