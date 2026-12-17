import axios from 'axios';

const resolveApiBaseUrl = () => {
  const raw = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
  if (!raw) return '/api';
  return raw.endsWith('/api') ? raw : `${raw}/api`;
};

const API_BASE_URL = resolveApiBaseUrl();

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 20000,
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    let message = error.response?.data?.message;

    if (!message) {
      if (error.code === 'ECONNABORTED') {
        message = 'Request timed out. Please try again.';
      } else if (status === 405 || (status === 404 && typeof error.response?.data === 'string')) {
        message = `API endpoint misconfigured (${API_BASE_URL}). Verify VITE_API_URL in Vercel and redeploy frontend.`;
      } else if (status >= 500) {
        message = `Backend server error (${status}). Check Vercel backend logs or MongoDB connection.`;
      } else if (!error.response) {
        message = `Unable to reach backend (${API_BASE_URL}). Check that backend is live and CLIENT_URL allows this origin.`;
      } else {
        message = `Request failed (${status || 'unknown'}). Please try again.`;
      }
    }

    return Promise.reject({
      ...error,
      friendlyMessage: message,
      status,
      errors: error.response?.data?.errors || [],
    });
  }
);

export default api;
