/**
 * Task CRUD API service functions.
 */

import axiosClient from './axiosClient';

/**
 * Strips empty strings and 'All' sentinel values before sending query params.
 * @param {Record<string, any>} params
 */
function cleanTaskParams(params = {}) {
  const cleaned = {};
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '' || value === 'All') {
      continue;
    }
    cleaned[key] = value;
  }
  return cleaned;
}

/**
 * Fetches paginated tasks and summary stats for the authenticated user.
 * @param {object} params - Query params (search, status, priority, sortBy, order, page, limit)
 */
export async function getTasks(params = {}) {
  const { data } = await axiosClient.get('/tasks', {
    params: cleanTaskParams(params),
  });
  return data;
}

/**
 * Fetches a single task by ID.
 * @param {string} id
 */
export async function getTaskById(id) {
  const { data } = await axiosClient.get(`/tasks/${id}`);
  return data;
}

/**
 * Creates a new task for the authenticated user.
 * @param {{ title: string, description?: string, priority?: string, status?: string, due_date?: string | null }} payload
 */
export async function createTask(payload) {
  const { data } = await axiosClient.post('/tasks', payload);
  return data;
}

/**
 * Updates an existing task by ID.
 * @param {string} id
 * @param {object} payload
 */
export async function updateTask(id, payload) {
  const { data } = await axiosClient.put(`/tasks/${id}`, payload);
  return data;
}

/**
 * Deletes a task by ID.
 * @param {string} id
 */
export async function deleteTask(id) {
  const { data } = await axiosClient.delete(`/tasks/${id}`);
  return data;
}
