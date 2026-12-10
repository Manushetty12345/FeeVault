export const ADMIN_API_BASE =
  import.meta.env.VITE_ADMIN_API_URL || 'https://feevault-backend.onrender.com/api/v1/admin';

const TOKEN_KEY = 'fv_admin_token';
const USER_KEY = 'fv_admin_user';

export function getStoredAuth() {
  try {
    const token = localStorage.getItem(TOKEN_KEY);
    const raw = localStorage.getItem(USER_KEY);
    if (!token || !raw) return null;
    return { token, user: JSON.parse(raw) };
  } catch {
    return null;
  }
}

export function setStoredAuth(token, user) {
  if (!token || !user) {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    return;
  }
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

async function req(path, options = {}) {
  const stored = getStoredAuth();
  const headers = {
    'Content-Type': 'application/json',
    ...(stored?.token ? { Authorization: `Bearer ${stored.token}` } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(`${ADMIN_API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.success === false) {
    const err = new Error(data.message || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

export const adminApi = {
  // 1. Auth & Registration (Email + Password, Direct JWT)
  getSetupStatus: () => req('/auth/setup-status'),
  registerAdmin: (payload) => req('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (email, password) => req('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  me: () => req('/auth/me'),

  // 2. Dashboard
  getDashboard: () => req('/dashboard'),

  // 3. Schools
  getSchools: () => req('/schools'),
  createSchool: (payload) => req('/schools', { method: 'POST', body: JSON.stringify(payload) }),
  updateSchool: (id, payload) => req(`/schools/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  approveSchool: (id) => req(`/schools/${id}/approve`, { method: 'PATCH' }),
  toggleSchoolStatus: (id) => req(`/schools/${id}/toggle-status`, { method: 'PATCH' }),
  logSchoolCall: (id, note) => req(`/schools/${id}/call-log`, { method: 'POST', body: JSON.stringify({ note }) }),
  uploadSchoolDocs: (id, files) => req(`/schools/${id}/docs`, { method: 'POST', body: JSON.stringify({ files }) }),

  // 4. Parents
  getParents: () => req('/parents'),
  logParentCall: (id, note) => req(`/parents/${id}/call-log`, { method: 'POST', body: JSON.stringify({ note }) }),
  toggleBlockParent: (id) => req(`/parents/${id}/toggle-block`, { method: 'PATCH' }),

  // 5. Verification Queue
  getVerificationQueue: () => req('/verification-queue'),
  updateVerificationItem: (id, payload) => req(`/verification-queue/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  enrollVerifiedSchool: (id, customCode) => req(`/verification-queue/${id}/enroll`, { method: 'POST', body: JSON.stringify({ customCode }) }),
  toggleAutoFetch: (id) => req(`/verification-queue/${id}/auto-fetch`, { method: 'PATCH' }),

  // 6. Escrow & Disbursals
  getDisbursals: () => req('/disbursals'),
  sendDisbursalMail: (id) => req(`/disbursals/${id}/send-mail`, { method: 'POST' }),
  confirmSchoolDisbursal: (id) => req(`/disbursals/${id}/confirm-school`, { method: 'POST' }),
  releaseEscrowBatch: (id) => req(`/disbursals/${id}/release`, { method: 'POST' }),

  // 7. Discontinue Cases
  getDiscontinue: () => req('/discontinue'),
  uploadDiscontinueTc: (id, filename) => req(`/discontinue/${id}/upload-tc`, { method: 'POST', body: JSON.stringify({ filename }) }),
  verifyDiscontinueTc: (id) => req(`/discontinue/${id}/verify`, { method: 'POST' }),
  rejectDiscontinueCase: (id, reason) => req(`/discontinue/${id}/reject`, { method: 'POST', body: JSON.stringify({ reason }) }),
  approveDiscontinueRefund: (id) => req(`/discontinue/${id}/approve`, { method: 'POST' }),

  // 8. Subscription & Finance
  getSubscriptions: () => req('/subscriptions'),
  generatePendingInvoices: () => req('/subscriptions/generate-invoices', { method: 'POST' }),
  retrySubscription: (id) => req(`/subscriptions/retry/${id}`, { method: 'POST' }),
  adjustCoins: (payload) => req('/subscriptions/coins/adjust', { method: 'POST', body: JSON.stringify(payload) }),

  // 9. Support, Notifications, Reports, Audit, Team, Settings
  getTickets: () => req('/tickets'),
  updateTicket: (id, payload) => req(`/tickets/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  replyTicket: (id, text) => req(`/tickets/${id}/reply`, { method: 'POST', body: JSON.stringify({ text }) }),
  getNotifications: () => req('/notifications'),
  exportReport: (key) => req(`/reports/${key}`),
  getAuditLogs: () => req('/audit-logs'),
  getTeam: () => req('/team'),
  inviteTeamMember: (payload) => req('/team/invite', { method: 'POST', body: JSON.stringify(payload) }),
  toggleTeamMember: (id) => req(`/team/${id}/toggle`, { method: 'PATCH' }),
  getSettings: () => req('/settings'),
  saveSettings: (payload) => req('/settings', { method: 'PUT', body: JSON.stringify(payload) }),
};
