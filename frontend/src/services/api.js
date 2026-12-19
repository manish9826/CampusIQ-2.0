/**
 * Centralized CampusIQ 2.0 API client.
 *
 * All endpoint paths use explicit `/api/...` relative routes.
 * Set `VITE_API_BASE_URL=https://your-backend-domain.onrender.com` in production
 * (both bare origin and trailing `/api` values are normalized safely).
 */

const RAW_BASE = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '');
const API_ORIGIN = RAW_BASE.endsWith('/api') ? RAW_BASE.slice(0, -4) : RAW_BASE;

export function getToken() {
  return localStorage.getItem('campusiq_token');
}

export function setToken(token) {
  if (token) localStorage.setItem('campusiq_token', token);
  else localStorage.removeItem('campusiq_token');
}

async function request(path, { method = 'GET', body, auth = true, responseType = 'json' } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (auth) {
    const token = getToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;
  }

  const url = `${API_ORIGIN}${path}`;
  const res = await fetch(url, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (responseType === 'blob') {
    if (!res.ok) {
      let msg = `Request failed (${res.status})`;
      try {
        const err = await res.json();
        msg = err.detail || msg;
      } catch {
        // non-JSON error body
      }
      const error = new Error(msg);
      error.status = res.status;
      throw error;
    }
    return res.blob();
  }

  if (res.status === 204) return null;

  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }

  if (!res.ok) {
    let msg = `Request failed (${res.status})`;
    if (data?.detail) {
      if (typeof data.detail === 'string') msg = data.detail;
      else if (Array.isArray(data.detail)) {
        msg = data.detail
          .map((d) => {
            const loc = Array.isArray(d.loc) ? d.loc.slice(1).join('.') : '';
            return loc ? `${loc}: ${d.msg}` : d.msg;
          })
          .join(' • ');
      }
    }
    const error = new Error(msg);
    error.status = res.status;
    error.data = data;
    throw error;
  }

  return data;
}

export const api = {
  // System & public intelligence
  health: () => request('/api/health', { auth: false }),
  getAnalytics: (branch) =>
    request(
      `/api/analytics${branch && branch !== 'All' ? `?branch=${encodeURIComponent(branch)}` : ''}`,
      { auth: false }
    ),
  getInsights: () => request('/api/insights', { auth: false }),
  getModelMetrics: () => request('/api/model/metrics', { auth: false }),
  getFeatureImportance: () => request('/api/model/feature-importance', { auth: false }),
  submitContact: (payload) => request('/api/contact', { method: 'POST', body: payload, auth: false }),

  // Authentication
  register: (payload) => request('/api/auth/register', { method: 'POST', body: payload, auth: false }),
  login: (payload) => request('/api/auth/login', { method: 'POST', body: payload, auth: false }),
  me: () => request('/api/auth/me'),

  // Student profile & dashboard
  getProfile: () => request('/api/student/profile'),
  updateProfile: (payload) => request('/api/student/profile', { method: 'PUT', body: payload }),
  getDashboardSummary: () => request('/api/dashboard/summary'),

  // Predictions & PDF report
  predict: (payload) => request('/api/predict', { method: 'POST', body: payload }),
  getPredictionHistory: ({ search = '', branch = 'All', sort = 'newest' } = {}) => {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (branch && branch !== 'All') params.set('branch', branch);
    if (sort) params.set('sort', sort);
    return request(`/api/predictions/history?${params.toString()}`);
  },
  getPredictionById: (id) => request(`/api/predictions/${id}`),
  deletePrediction: (id) => request(`/api/predictions/${id}`, { method: 'DELETE' }),
  downloadReportPdf: (id) => request(`/api/predictions/${id}/report`, { responseType: 'blob' }),

  // Skills & readiness
  analyzeSkills: (features) => request('/api/skills/analyze', { method: 'POST', body: features, auth: false }),
  analyzeReadiness: (features) => request('/api/readiness/analyze', { method: 'POST', body: features, auth: false }),

  // Simulator
  simulateSalary: (baseProfile, modifiedProfile) =>
    request('/api/simulator/predict', {
      method: 'POST',
      body: { base_profile: baseProfile, modified_profile: modifiedProfile },
    }),

  // Roadmap
  getRoadmap: () => request('/api/roadmap'),
  generateRoadmap: (payload = {}) => request('/api/roadmap/generate', { method: 'POST', body: payload }),
  updateRoadmapTask: (taskId, isCompleted) =>
    request(`/api/roadmap/tasks/${taskId}`, { method: 'PUT', body: { is_completed: isCompleted } }),

  // AI Placement Assistant
  assistantChat: (message, latestPredictionId = null) =>
    request('/api/assistant/chat', {
      method: 'POST',
      body: { message, latest_prediction_id: latestPredictionId },
    }),
};

export const BRANCH_OPTIONS = [
  'CSE',
  'IT',
  'AI/DS',
  'ECE',
  'EEE',
  'Mechanical',
  'Civil',
  'Chemical',
];

export const DEFAULT_FEATURES = {
  tenth_percentage: 84,
  twelfth_percentage: 82,
  cgpa: 7.9,
  branch: 'CSE',
  graduation_year: 2026,
  programming_score: 74,
  dsa_score: 68,
  db_score: 66,
  web_dev_score: 70,
  ai_ml_score: 58,
  projects_count: 3,
  certifications_count: 2,
  internship_count: 1,
  internship_duration_months: 3,
  aptitude_score: 72,
  communication_score: 74,
  extracurricular_score: 65,
};
