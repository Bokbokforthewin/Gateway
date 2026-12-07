/* global __APP_URL__ */
import axios from 'axios';

const AUTH_TOKEN_KEY = 'auth_token';
const AUTH_USER_KEY = 'auth_user';

const resolvedBaseUrl =
  typeof __APP_URL__ !== 'undefined' && __APP_URL__
    ? __APP_URL__
    : '/api';

const api = axios.create({
  baseURL: resolvedBaseUrl.replace(/\/+$/, ''),
  timeout: 15000,
  headers: {
    Accept: 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  },
});

export const getAuthToken = () => localStorage.getItem(AUTH_TOKEN_KEY);

export const setAuthSession = ({ token, user }) => {
  if (token) {
    localStorage.setItem(AUTH_TOKEN_KEY, token);
  }
  if (user) {
    localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
  }
};

export const clearAuthSession = () => {
  localStorage.removeItem(AUTH_TOKEN_KEY);
  localStorage.removeItem(AUTH_USER_KEY);
};

api.interceptors.request.use(
  (config) => {
    const token = getAuthToken();
    if (token) {
      config.headers = config.headers ?? {};
      config.headers.Authorization = `Bearer ${token}`;
    }

    if (config.data instanceof FormData && config.headers) {
      delete config.headers['Content-Type'];
    }

    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const requestUrl = error.config?.url ?? '';
    const isLoginRequest = requestUrl.endsWith('/login');

    if (status === 401 && !isLoginRequest) {
      clearAuthSession();
      if (window.location.pathname !== '/login') {
        window.location.replace('/login');
      }
    }

    return Promise.reject(error);
  }
);

export const pingBackend = async () => {
  const { data } = await api.get('/ping');
  return data;
};

export const loginAdmin = async (credentials) => {
  const { data } = await api.post('/login', credentials);
  setAuthSession(data);
  return data;
};

export const fetchCurrentAdmin = async () => {
  const { data } = await api.get('/me');
  return data;
};

export const logoutAdmin = async () => {
  try {
    await api.post('/logout');
  } finally {
    clearAuthSession();
  }
};

export default api;