import axios from 'axios';
import { clearGuest, guestToken, onFreeLesson } from '@/lib/guest';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://bclt-academy-backend.onrender.com/api';

// Create axios instance
export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add JWT token
api.interceptors.request.use(
  (config) => {
    // The free lesson page never uses a login: signed-in students are sent to their own lesson page
    const token = onFreeLesson() ? guestToken() : localStorage.getItem('jwt_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle network errors (backend unreachable, DNS failure, etc.)
    if (!error.response) {
      console.error('[API] Network error — backend may be unreachable:', error.message);
      // Attach a user-friendly message for components to use
      error.userMessage = 'Le serveur est temporairement indisponible. Veuillez réessayer.';
      return Promise.reject(error);
    }

    if (error.response.status === 401 && onFreeLesson()) {
      clearGuest();
      return Promise.reject(error);
    }

    // Only when a login was sent: an anonymous visitor is never pushed to the login page
    if (error.response.status === 401 && localStorage.getItem('jwt_token')) {
      // Token expired or invalid
      localStorage.removeItem('jwt_token');
      localStorage.removeItem('auth-storage');
      window.location.href = '/login';
    }

    return Promise.reject(error);
  }
);

export default api;
