import axios from 'axios';

// Axios instance for API requests. 
// In development: uses Vite proxy (baseURL: '/')
// In production: uses environment variable for backend URL
const api = axios.create({ 
  baseURL: import.meta.env.VITE_API_BASE_URL || '/' 
});

// Attach JWT to every request if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;





