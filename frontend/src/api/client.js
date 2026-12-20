import axios from 'axios';

const TOKEN_KEY = 'fixflow.accessToken';
export const UNAUTHORIZED_EVENT = 'fixflow:unauthorized';

/** Small wrapper around localStorage so a blocked storage never crashes the app. */
export const tokenStorage = {
  get() {
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  },
  set(token) {
    try {
      localStorage.setItem(TOKEN_KEY, token);
    } catch {
      /* storage unavailable: the session simply lasts until reload */
    }
  },
  clear() {
    try {
      localStorage.removeItem(TOKEN_KEY);
    } catch {
      /* ignore */
    }
  },
};

/** Error type thrown by every API call, with a readable message for the UI. */
export class ApiError extends Error {
  constructor(message, status = 0, details = []) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// Request interceptor: attach the JWT to every call.
api.interceptors.request.use((config) => {
  const token = tokenStorage.get();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor: unwrap the NestJS { success, data, requestId } envelope
// and turn every failure into an ApiError with a clear message.
api.interceptors.response.use(
  (response) => {
    const body = response.data;
    if (body && typeof body === 'object' && 'success' in body && 'data' in body) {
      return body.data;
    }
    return body;
  },
  (error) => {
    if (!error.response) {
      const message =
        error.code === 'ECONNABORTED'
          ? 'The server took too long to answer. Try again.'
          : 'Cannot reach the FixFlow server. Check that the backend is running on port 3000.';
      return Promise.reject(new ApiError(message, 0));
    }

    const { status, data } = error.response;
    const raw = data?.message;
    const details = Array.isArray(raw) ? raw : raw ? [String(raw)] : [];
    const message = details.length > 0 ? details.join(' ') : `Request failed (${status}).`;

    // An expired or invalid token on a protected call ends the session.
    const isAuthCall = error.config?.url?.startsWith('/auth/login') || error.config?.url?.startsWith('/auth/register');
    if (status === 401 && !isAuthCall && tokenStorage.get()) {
      tokenStorage.clear();
      window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
    }

    return Promise.reject(new ApiError(message, status, details));
  },
);

export default api;
