import axios from 'axios';
import { normalizeApiError } from './error';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://167.148.33.195:3000/api',
  //baseURL: 'http://167.148.33.195:3000/api',
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    error.normalized = normalizeApiError(error);

    if (error?.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');

      if (window.location.pathname !== '/login') {
        window.location.replace('/login');
      }
    }

    return Promise.reject(error);
  },
);
