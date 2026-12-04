import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('techworld_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const currentPath = window.location.pathname;
      const isAuthRequest = error.config?.url?.includes('/auth/login') || error.config?.url?.includes('/auth/register');
      if (!isAuthRequest && localStorage.getItem('techworld_token')) {
        localStorage.removeItem('techworld_token');
        localStorage.removeItem('techworld_user');
        if (currentPath !== '/login') {
          window.dispatchEvent(new Event('techworld:auth-expired'));
        }
      }
    }
    return Promise.reject(error);
  }
);

export default api;
