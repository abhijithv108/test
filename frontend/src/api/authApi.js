/**
 * Authentication API service functions.
 */

import axiosClient from './axiosClient';

/**
 * Registers a new user account.
 * @param {{ name: string, email: string, password: string, confirmPassword?: string }} payload
 */
export async function registerUser(payload) {
  const { data } = await axiosClient.post('/auth/register', payload);
  return data;
}

/**
 * Logs in an existing user.
 * @param {{ email: string, password: string }} payload
 */
export async function loginUser(payload) {
  const { data } = await axiosClient.post('/auth/login', payload);
  return data;
}

/**
 * Retrieves the currently authenticated user's profile.
 */
export async function getProfile() {
  const { data } = await axiosClient.get('/auth/profile');
  return data;
}
