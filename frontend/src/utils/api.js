import axios from 'axios';
import { API_BASE_URL } from './constants';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach JWT token to all requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('finapp_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for token expiry handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Token expired or invalid — clear storage and redirect to welcome
      localStorage.removeItem('finapp_token');
      localStorage.removeItem('finapp_user');
      const currentPath = window.location.pathname;
      const authPaths = ['/login', '/register', '/verify-otp', '/welcome', '/'];
      if (!authPaths.includes(currentPath)) {
        window.location.href = '/welcome';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
