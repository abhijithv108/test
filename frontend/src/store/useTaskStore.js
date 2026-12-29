/**
 * Task management Zustand store.
 * Manages tasks, dashboard KPI stats, synchronized query filters, pagination,
 * race-safe fetching, and CRUD mutations.
 */

import { create } from 'zustand';
import {
  getTasks as getTasksApi,
  createTask as createTaskApi,
  updateTask as updateTaskApi,
  deleteTask as deleteTaskApi,
} from '../api/taskApi';
import { extractApiError } from '../api/axiosClient';

export const DEFAULT_TASK_FILTERS = {
  search: '',
  status: 'All',
  priority: 'All',
  sortBy: 'createdAt',
  order: 'desc',
  page: 1,
  limit: 10,
};

const DEFAULT_STATS = {
  total: 0,
  pending: 0,
  inProgress: 0,
  completed: 0,
};

const DEFAULT_PAGINATION = {
  page: 1,
  limit: 10,
  totalItems: 0,
  totalPages: 1,
  hasNextPage: false,
  hasPrevPage: false,
};

// Tracks latest in-flight fetch to discard out-of-order responses during fast typing/filtering.
let activeFetchId = 0;

export const useTaskStore = create((set, get) => ({
  tasks: [],
  stats: { ...DEFAULT_STATS },
  filters: { ...DEFAULT_TASK_FILTERS },
  pagination: { ...DEFAULT_PAGINATION },
  loading: false,
  submitting: false,
  error: null,

  clearError: () => set({ error: null }),

  /**
   * Fetches tasks and summary stats using current (or overridden) filter state.
   */
  fetchTasks: async (overrideFilters = null) => {
    const requestId = ++activeFetchId;
    const queryFilters = overrideFilters
      ? { ...get().filters, ...overrideFilters }
      : get().filters;

    set({ loading: true, error: null });

    try {
      const response = await getTasksApi(queryFilters);
      if (requestId !== activeFetchId) {
        return { success: true, stale: true };
      }

      const { tasks = [], stats = DEFAULT_STATS, pagination = DEFAULT_PAGINATION } =
        response?.data || {};

      set({
        tasks,
        stats: { ...DEFAULT_STATS, ...stats },
        pagination: { ...DEFAULT_PAGINATION, ...pagination },
        filters: queryFilters,
        loading: false,
        error: null,
      });

      return { success: true, data: response?.data };
    } catch (error) {
      if (requestId !== activeFetchId) {
        return { success: false, stale: true };
      }
      const parsed = extractApiError(error);
      set({ loading: false, error: parsed.message });
      return { success: false, message: parsed.message, fieldErrors: parsed.fieldErrors };
    }
  },

  /**
   * Creates a task and refreshes the list/stats so server pagination stays exact.
   */
  createTask: async (payload) => {
    set({ submitting: true, error: null });
    try {
      const response = await createTaskApi(payload);
      set({ submitting: false });
      await get().fetchTasks();
      return { success: true, task: response?.data?.task, message: response?.message };
    } catch (error) {
      const parsed = extractApiError(error);
      set({ submitting: false, error: parsed.message });
      return { success: false, message: parsed.message, fieldErrors: parsed.fieldErrors };
    }
  },

  /**
   * Updates an existing task and refreshes the list/stats.
   */
  updateTask: async (id, payload) => {
    set({ submitting: true, error: null });
    try {
      const response = await updateTaskApi(id, payload);
      set({ submitting: false });
      await get().fetchTasks();
      return { success: true, task: response?.data?.task, message: response?.message };
    } catch (error) {
      const parsed = extractApiError(error);
      set({ submitting: false, error: parsed.message });
      return { success: false, message: parsed.message, fieldErrors: parsed.fieldErrors };
    }
  },

  /**
   * Deletes a task. If it was the last item on a page > 1, steps back one page cleanly.
   */
  deleteTask: async (id) => {
    set({ submitting: true, error: null });
    try {
      const response = await deleteTaskApi(id);
      const { tasks, filters } = get();
      const shouldStepBack = tasks.length === 1 && filters.page > 1;
      const nextFilters = shouldStepBack
        ? { ...filters, page: filters.page - 1 }
        : filters;

      set({ submitting: false, filters: nextFilters });
      await get().fetchTasks(nextFilters);
      return { success: true, message: response?.message };
    } catch (error) {
      const parsed = extractApiError(error);
      set({ submitting: false, error: parsed.message });
      return { success: false, message: parsed.message };
    }
  },

  /**
   * Updates one or more filter fields.
   * Automatically resets `page` to 1 whenever non-pagination filters change.
   * Usage: setFilter('status', 'Pending') or setFilter({ search: 'api', priority: 'High' })
   */
  setFilter: (keyOrObject, value) => {
    const patch =
      typeof keyOrObject === 'string' ? { [keyOrObject]: value } : { ...keyOrObject };
    const isOnlyPaginationChange = Object.keys(patch).every(
      (k) => k === 'page' || k === 'limit'
    );

    const nextFilters = {
      ...get().filters,
      ...patch,
      ...(isOnlyPaginationChange || patch.page !== undefined ? {} : { page: 1 }),
    };

    set({ filters: nextFilters });
    return nextFilters;
  },

  /**
   * Resets all task filters back to defaults.
   */
  resetFilters: () => {
    const reset = { ...DEFAULT_TASK_FILTERS };
    set({ filters: reset });
    return reset;
  },

  /**
   * Clears cached user tasks/stats (called on logout).
   */
  resetStore: () => {
    activeFetchId += 1;
    set({
      tasks: [],
      stats: { ...DEFAULT_STATS },
      filters: { ...DEFAULT_TASK_FILTERS },
      pagination: { ...DEFAULT_PAGINATION },
      loading: false,
      submitting: false,
      error: null,
    });
  },
}));

export default useTaskStore;
