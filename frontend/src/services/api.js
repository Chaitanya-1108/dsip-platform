/**
 * Frontend API Service Layer.
 * Interacts with the DSIP Flask backend REST APIs.
 */
const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const getAuthToken = () => localStorage.getItem('dsip_token');
export const setAuthToken = (token) => {
  if (token) localStorage.setItem('dsip_token', token);
  else localStorage.removeItem('dsip_token');
};

export const getAdminKey = () => localStorage.getItem('dsip_admin_key');
export const setAdminKey = (key) => {
  if (key) localStorage.setItem('dsip_admin_key', key);
  else localStorage.removeItem('dsip_admin_key');
};

const getHeaders = (isMultipart = false, customAdminKey = null) => {
  const headers = {};
  const token = getAuthToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  const adminKey = customAdminKey || getAdminKey();
  if (adminKey) {
    headers['X-Admin-Key'] = adminKey;
  }
  if (!isMultipart) {
    headers['Content-Type'] = 'application/json';
  }
  return headers;
};

export const api = {
  // Auth
  async login(email, password) {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ email, password })
    });
    return res.json();
  },

  async register(name, email, password) {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ name, email, password })
    });
    return res.json();
  },

  async getMe() {
    const res = await fetch(`${API_BASE}/auth/me`, {
      headers: getHeaders()
    });
    return res.json();
  },

  // Dashboard & Metrics
  async getDashboard() {
    const res = await fetch(`${API_BASE}/dashboard`);
    return res.json();
  },

  // History
  async getHistory(type = 'all', search = '') {
    const params = new URLSearchParams();
    if (type && type !== 'all') params.append('type', type);
    if (search) params.append('search', search);
    const res = await fetch(`${API_BASE}/history?${params.toString()}`, {
      headers: getHeaders()
    });
    return res.json();
  },

  async getAnalysisDetail(analysisId) {
    const res = await fetch(`${API_BASE}/history/${analysisId}`, {
      headers: getHeaders()
    });
    return res.json();
  },

  async deleteHistory(analysisId) {
    const res = await fetch(`${API_BASE}/history/${analysisId}`, {
      method: 'DELETE',
      headers: getHeaders()
    });
    return res.json();
  },

  // Intelligence Scanners
  async analyzeUrl(url) {
    const res = await fetch(`${API_BASE}/analyze/url`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ url })
    });
    return res.json();
  },

  async analyzeMessage(message) {
    const res = await fetch(`${API_BASE}/analyze/message`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ message })
    });
    return res.json();
  },

  async analyzeImage(file) {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch(`${API_BASE}/analyze/image`, {
      method: 'POST',
      headers: getHeaders(true),
      body: formData
    });
    return res.json();
  },

  async analyzePdf(file) {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch(`${API_BASE}/analyze/pdf`, {
      method: 'POST',
      headers: getHeaders(true),
      body: formData
    });
    return res.json();
  },

  async analyzeQr(file) {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch(`${API_BASE}/analyze/qr`, {
      method: 'POST',
      headers: getHeaders(true),
      body: formData
    });
    return res.json();
  },

  // Reports
  getPdfReportUrl(analysisId) {
    return `${API_BASE}/reports/${analysisId}/pdf`;
  },

  getJsonReportUrl(analysisId) {
    return `${API_BASE}/reports/${analysisId}/json`;
  },

  // Owner/Admin Model Intelligence Telemetry
  async getAdminMetrics(overrideKey = null) {
    const res = await fetch(`${API_BASE}/admin/metrics`, {
      headers: getHeaders(false, overrideKey)
    });
    return res.json();
  },

  async diagnoseUrlFeatures(url, overrideKey = null) {
    const res = await fetch(`${API_BASE}/admin/diagnose`, {
      method: 'POST',
      headers: getHeaders(false, overrideKey),
      body: JSON.stringify({ url })
    });
    return res.json();
  }
};
