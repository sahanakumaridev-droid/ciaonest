/**
 * Notifications API service — list, unread count, mark read.
 * Each function uses try/catch and throws ErrorTraits AppError on failure.
 */

import apiClient from '../axios.config.js';
import ResponseTraits from '../../lib/traits/response.traits.js';
import ErrorTraits from '../../lib/traits/error.traits.js';
import { unwrapList } from '../lib/unwrapList.js';

/**
 * List notifications for the authenticated user.
 *
 * @endpoint GET /notifications
 * @param {object} [params]
 * @returns {Promise<{ items: object[], meta: object|null }>}
 */
export async function list(params = {}) {
  try {
    const response = await apiClient.get('/notifications', { params });
    return unwrapList(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * Unread notification count.
 *
 * @endpoint GET /notifications/unread-count
 * @returns {Promise<{ unreadCount: number }>}
 */
export async function getUnreadCount() {
  try {
    const response = await apiClient.get('/notifications/unread-count');
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * Mark a single notification as read.
 *
 * @endpoint PATCH /notifications/:id/read
 * @param {number|string} id
 * @returns {Promise<object>}
 */
export async function markRead(id) {
  try {
    const response = await apiClient.patch(`/notifications/${id}/read`);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * Mark all notifications as read.
 *
 * @endpoint POST /notifications/read-all
 * @returns {Promise<{ unreadCount: number }>}
 */
export async function markAllRead() {
  try {
    const response = await apiClient.post('/notifications/read-all');
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

const notificationsService = {
  list,
  getUnreadCount,
  markRead,
  markAllRead,
};

export default notificationsService;
