import axios from 'axios';

// Prefer a runtime override (useful for static deploys) -> window.__API_BASE
// Fallback to Vite build-time env or localhost.
const runtimeBase = (typeof window !== 'undefined' && (window as any).__API_BASE) || null;
const baseURL = runtimeBase || import.meta.env.VITE_API_BASE || 'http://127.0.0.1:8000/api';

const api = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach auth token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Refresh token on 401
api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const originalRequest = error.config;
    if (error.response && error.response.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      const refresh = localStorage.getItem('refresh');
      if (refresh) {
        try {
          const resp = await axios.post(`${baseURL}/auth/token/refresh/`, { refresh });
          localStorage.setItem('access', resp.data.access);
          originalRequest.headers.Authorization = `Bearer ${resp.data.access}`;
          return axios(originalRequest);
        } catch (err) {
          localStorage.removeItem('access');
          localStorage.removeItem('refresh');
          window.location.href = '/login';
        }
      } else {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
