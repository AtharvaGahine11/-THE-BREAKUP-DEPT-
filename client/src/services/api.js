import axios from 'axios';
import storage from './storage';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1';

export const AUTH_TOKEN_KEY = 'bd_auth_token';
export const GUEST_TOKEN_KEY = 'bd_guest_token';

let onUnauthorizedHandler = null;

export function setUnauthorizedHandler(handler) {
  onUnauthorizedHandler = handler;
}

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  config.headers = config.headers || {};
  const token = storage.get(AUTH_TOKEN_KEY, null);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  const guestToken = storage.get(GUEST_TOKEN_KEY, null, 'session');
  if (guestToken) {
    config.headers['X-Guest-Token'] = guestToken;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const reqUrl = error?.config?.url || '';
    const isAuthAttempt =
      reqUrl.includes('/auth/login') || reqUrl.includes('/auth/register');

    if (status === 401 && !isAuthAttempt) {
      const hadToken = Boolean(storage.get(AUTH_TOKEN_KEY, null));
      if (hadToken && typeof onUnauthorizedHandler === 'function') {
        onUnauthorizedHandler();
      }
    }
    return Promise.reject(error);
  }
);

export async function fetchHealth() {
  const response = await api.get('/health');
  return response.data;
}

export default api;
