import axios from 'axios';

const TOKEN_KEY = 'skillsphere_access_token';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;
    const isAuthEndpoint = originalRequest?.url?.startsWith('/auth/');

    if (status === 401 && originalRequest && !originalRequest._retry && !isAuthEndpoint) {
      originalRequest._retry = true;

      try {
        const { data } = await api.post('/auth/refresh');
        localStorage.setItem(TOKEN_KEY, data.accessToken);
        originalRequest.headers.Authorization = `Bearer ${data.accessToken}`;
        if (import.meta.env.DEV) console.debug('[auth] access token refreshed');
        return api(originalRequest);
      } catch (refreshError) {
        localStorage.removeItem(TOKEN_KEY);
        if (import.meta.env.DEV) console.debug('[auth] refresh failed; local token removed');
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);
export default api;