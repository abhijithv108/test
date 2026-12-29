/**
 * Authentication Zustand store.
 * Persists only the JWT token in localStorage and verifies it against /auth/profile
 * on app startup so stale or revoked sessions are invalidated automatically.
 */

import { create } from 'zustand';
import { registerUser, loginUser, getProfile } from '../api/authApi';
import {
  AUTH_TOKEN_KEY,
  extractApiError,
  setUnauthorizedHandler,
} from '../api/axiosClient';
import { useTaskStore } from './useTaskStore';

function readStoredToken() {
  try {
    return localStorage.getItem(AUTH_TOKEN_KEY);
  } catch {
    return null;
  }
}

function writeStoredToken(token) {
  try {
    if (token) {
      localStorage.setItem(AUTH_TOKEN_KEY, token);
    } else {
      localStorage.removeItem(AUTH_TOKEN_KEY);
    }
  } catch {
    // Ignore restricted storage contexts.
  }
}

export const useAuthStore = create((set, get) => ({
  user: null,
  token: readStoredToken(),
  isAuthenticated: false,
  isInitialized: false,
  loading: false,
  error: null,

  clearError: () => set({ error: null }),

  /**
   * Registers a new user and stores the issued JWT token.
   */
  register: async (payload) => {
    set({ loading: true, error: null });
    try {
      const response = await registerUser(payload);
      const { token, user } = response?.data || {};
      writeStoredToken(token);

      set({
        user,
        token,
        isAuthenticated: true,
        isInitialized: true,
        loading: false,
        error: null,
      });

      return { success: true, user, message: response?.message };
    } catch (error) {
      const parsed = extractApiError(error);
      set({ loading: false, error: parsed.message });
      return { success: false, message: parsed.message, fieldErrors: parsed.fieldErrors };
    }
  },

  /**
   * Authenticates an existing user and stores the issued JWT token.
   */
  login: async (payload) => {
    set({ loading: true, error: null });
    try {
      const response = await loginUser(payload);
      const { token, user } = response?.data || {};
      writeStoredToken(token);

      set({
        user,
        token,
        isAuthenticated: true,
        isInitialized: true,
        loading: false,
        error: null,
      });

      return { success: true, user, message: response?.message };
    } catch (error) {
      const parsed = extractApiError(error);
      set({ loading: false, error: parsed.message });
      return { success: false, message: parsed.message, fieldErrors: parsed.fieldErrors };
    }
  },

  /**
   * Logs out the current user, clears persisted token, and wipes cached task data.
   */
  logout: () => {
    writeStoredToken(null);
    useTaskStore.getState().resetStore();
    set({
      user: null,
      token: null,
      isAuthenticated: false,
      isInitialized: true,
      loading: false,
      error: null,
    });
  },

  /**
   * Fetches and verifies the authenticated user's profile using the stored token.
   */
  fetchProfile: async () => {
    const token = get().token || readStoredToken();
    if (!token) {
      set({
        user: null,
        token: null,
        isAuthenticated: false,
        isInitialized: true,
        loading: false,
      });
      return { success: false };
    }

    set({ loading: true, error: null });
    try {
      const response = await getProfile();
      const user = response?.data?.user || null;

      set({
        user,
        token,
        isAuthenticated: Boolean(user),
        isInitialized: true,
        loading: false,
        error: null,
      });

      return { success: true, user };
    } catch (error) {
      const parsed = extractApiError(error);
      // Clear token on unauthorized/invalid session so stale tokens don't linger.
      if (parsed.status === 401 || parsed.status === 403) {
        writeStoredToken(null);
        useTaskStore.getState().resetStore();
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          isInitialized: true,
          loading: false,
          error: null,
        });
      } else {
        set({
          isInitialized: true,
          loading: false,
          error: parsed.message,
        });
      }
      return { success: false, message: parsed.message };
    }
  },

  /**
   * Verifies any persisted session once on app mount.
   */
  initializeAuth: async () => {
    const token = readStoredToken();
    if (!token) {
      set({
        user: null,
        token: null,
        isAuthenticated: false,
        isInitialized: true,
      });
      return;
    }
    set({ token });
    await get().fetchProfile();
  },
}));

// Register auto-logout handler with axiosClient without creating a circular import.
setUnauthorizedHandler(() => {
  useAuthStore.getState().logout();
});

export default useAuthStore;
