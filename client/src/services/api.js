/**
 * api.js — Axios instance with in-memory access token.
 *
 * Access token is kept in a module-level variable (never localStorage) to
 * prevent XSS token theft. The httpOnly refresh-token cookie is used to
 * silently restore the access token on page load or after a 401.
 */
import axios from 'axios';

// ── In-memory token store ─────────────────────────────────────────────────────
let _accessToken = null;

export function setAccessToken(token) {
  _accessToken = token;
}

export function getAccessToken() {
  return _accessToken;
}

export function clearAccessToken() {
  _accessToken = null;
}

// ── Axios instance ────────────────────────────────────────────────────────────
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  withCredentials: true, // send httpOnly refresh-token cookie automatically
});

// Attach access token from memory on every request
api.interceptors.request.use((config) => {
  if (_accessToken) {
    config.headers.Authorization = `Bearer ${_accessToken}`;
  }
  return config;
});

// On 401, try to refresh once, then give up
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const status          = error.response?.status;
    const isAuthEndpoint  = originalRequest?.url?.startsWith('/auth/');

    if (status === 401 && originalRequest && !originalRequest._retry && !isAuthEndpoint) {
      originalRequest._retry = true;

      try {
        const { data } = await api.post('/auth/refresh');
        setAccessToken(data.accessToken);
        originalRequest.headers.Authorization = `Bearer ${data.accessToken}`;
        if (import.meta.env.DEV) console.debug('[auth] access token refreshed');
        return api(originalRequest);
      } catch (refreshError) {
        clearAccessToken();
        if (import.meta.env.DEV) console.debug('[auth] refresh failed; clearing token');
        // Redirect to login — import and call your router here if needed,
        // or let ProtectedRoute handle the redirect on the next render.
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default api;