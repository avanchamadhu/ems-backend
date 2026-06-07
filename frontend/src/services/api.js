import axios from 'axios';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

// Attach user info to every request header for identification
api.interceptors.request.use((config) => {
  const user = localStorage.getItem('ems_user');
  if (user) {
    const { userId, role } = JSON.parse(user);
    config.headers['X-User-Id'] = userId;
    config.headers['X-User-Role'] = role;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 || err.response?.status === 403) {
      localStorage.removeItem('ems_user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default api;
