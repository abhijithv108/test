/**
 * Configured Axios HTTP client.
 * - Attaches Authorization: Bearer <token> from localStorage on every request.
 * - Handles 401 responses on protected endpoints by invoking the registered
 *   logout handler and redirecting to /login (avoiding circular store imports).
 */

import axios from 'axios';

export const AUTH_TOKEN_KEY = 'tm_auth_token';

const rawApiUrl =
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_API_BASE_URL ||
  'http://localhost:5000/api';
const API_BASE_URL = rawApiUrl.replace(/\/+$/, '');

let unauthorizedHandler = null;

/**
 * Registers a callback executed when a protected API request returns 401.
 * @param {() => void} handler
 */
export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

const axiosClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach JWT bearer token to outgoing requests when present.
axiosClient.interceptors.request.use(
  (config) => {
    try {
      const token = localStorage.getItem(AUTH_TOKEN_KEY);
      if (token) {
        config.headers = config.headers || {};
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch {
      // Ignore storage access errors (e.g., restricted browser contexts).
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Centralized 401 auto-logout & redirect for expired/invalid sessions.
axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const requestUrl = error.config?.url || '';
    const isAuthCredentialEndpoint =
      requestUrl.includes('/auth/login') || requestUrl.includes('/auth/register');

    if (status === 401 && !isAuthCredentialEndpoint) {
      if (typeof unauthorizedHandler === 'function') {
        unauthorizedHandler();
      } else {
        try {
          localStorage.removeItem(AUTH_TOKEN_KEY);
        } catch {
          // Ignore storage access errors.
        }
      }

      if (
        typeof window !== 'undefined' &&
        !window.location.pathname.startsWith('/login') &&
        !window.location.pathname.startsWith('/register')
      ) {
        window.location.replace('/login');
      }
    }

    return Promise.reject(error);
  }
);

/**
 * Extracts a clean, user-safe message and optional field-level error map from an Axios error.
 * @param {any} error
 * @returns {{ message: string, fieldErrors: Record<string, string>, status: number | null }}
 */
export function extractApiError(error) {
  if (!error?.response) {
    return {
      message: 'Unable to reach the server. Please check your connection and try again.',
      fieldErrors: {},
      status: null,
    };
  }

  const { status, data } = error.response;
  const fieldErrors = {};

  if (Array.isArray(data?.errors)) {
    for (const item of data.errors) {
      if (item?.field && item?.message && !fieldErrors[item.field]) {
        fieldErrors[item.field] = item.message;
      }
    }
  }

  return {
    message: data?.message || 'Something went wrong. Please try again.',
    fieldErrors,
    status,
  };
}

export default axiosClient;
