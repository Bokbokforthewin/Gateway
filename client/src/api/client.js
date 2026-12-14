import axios from 'axios';

const defaultApiUrl = import.meta.env.DEV ? 'http://localhost:8000/api' : '/api';
const API_URL = (import.meta.env.VITE_API_URL || defaultApiUrl).replace(/\/+$/, '');
const BACKEND_URL = (import.meta.env.VITE_BACKEND_URL || API_URL.replace(/\/api$/, '')).replace(/\/+$/, '');

const api = axios.create({
    baseURL: API_URL,
    timeout: 15000,
    withCredentials: true,
    withXSRFToken: true,
    headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
});

let csrfPromise;
export const initializeCsrf = () => {
    if (!csrfPromise) {
        csrfPromise = axios.get(`${BACKEND_URL}/sanctum/csrf-cookie`, {
            timeout: 15000,
            withCredentials: true,
            withXSRFToken: true,
            headers: { Accept: 'application/json' },
        }).catch((error) => {
            csrfPromise = undefined;
            throw error;
        });
    }
    return csrfPromise;
};

export const resetCsrf = () => { csrfPromise = undefined; };

api.interceptors.response.use((response) => response, (error) => {
    if (error.response?.status === 401 && !error.config?.url?.endsWith('/login')) {
        resetCsrf();
        if (typeof window !== 'undefined' && window.location.pathname === '/admin') {
            window.location.replace('/dev');
        }
    }
    return Promise.reject(error);
});

export const loginAdmin = async (credentials) => {
    await initializeCsrf();
    return (await api.post('/login', credentials)).data;
};

export const fetchCurrentAdmin = async () => (await api.get('/me')).data;

export const logoutAdmin = async () => {
    try {
        await initializeCsrf();
        await api.post('/logout');
    }
    finally { resetCsrf(); }
};

export default api;
