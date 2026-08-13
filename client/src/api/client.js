import axios from 'axios';

// ponytail: '/api' keeps Vite dev proxy working; VITE_API_URL overrides it in prod
const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api' });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default api;
