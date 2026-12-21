import axios from 'axios';

// In development Vite proxies /api to localhost:5000. In production the same
// relative path works when Express serves frontend/dist; VITE_API_URL may point
// to a separate API host and can include or omit the trailing /api segment.
function apiBaseUrl() {
  const configured = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
  if (!configured) return '/api';
  return /\/api$/i.test(configured) ? configured : `${configured}/api`;
}

const api = axios.create({
  baseURL: apiBaseUrl(),
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('s3_admin_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default api;

export const getImageUrl = (path) => {
  if (!path) return '';
  if (/^https?:\/\//i.test(path) || path.startsWith('data:') || path.startsWith('blob:')) return path;

  const normalized = path.startsWith('/') ? path : `/${path}`;
  const base = import.meta.env.VITE_API_URL
    ? import.meta.env.VITE_API_URL.replace(/\/api\/?$/, '')
    : '';

  // Backend-uploaded files are served by the API/backend host (e.g. /uploads/...).
  // Frontend static assets (e.g. /images/...) must stay on the frontend origin.
  if (/^\/uploads\//i.test(normalized)) {
    return `${base}${normalized}`;
  }

  return normalized;
};
