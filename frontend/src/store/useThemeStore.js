/**
 * Theme Zustand store (Light / Dark mode).
 * Persists user preference in localStorage and syncs the `dark` class on <html>.
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const THEME_STORAGE_KEY = 'tm_theme_preference';

function getInitialTheme() {
  if (typeof window === 'undefined') {
    return false;
  }
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (typeof parsed?.state?.isDark === 'boolean') {
        return parsed.state.isDark;
      }
    }
  } catch {
    // Fallback to OS preference below if stored value is malformed.
  }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
}

function applyDarkClass(isDark) {
  if (typeof document !== 'undefined') {
    document.documentElement.classList.toggle('dark', Boolean(isDark));
  }
}

export const useThemeStore = create(
  persist(
    (set, get) => ({
      isDark: getInitialTheme(),

      toggleTheme: () => {
        const next = !get().isDark;
        applyDarkClass(next);
        set({ isDark: next });
      },

      setDarkMode: (value) => {
        const next = Boolean(value);
        applyDarkClass(next);
        set({ isDark: next });
      },

      applyTheme: () => {
        applyDarkClass(get().isDark);
      },
    }),
    {
      name: THEME_STORAGE_KEY,
      partialize: (state) => ({ isDark: state.isDark }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          applyDarkClass(state.isDark);
        }
      },
    }
  )
);

export default useThemeStore;
