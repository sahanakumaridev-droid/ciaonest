/**
 * Messages API service — threads, send, mark read.
 * Each function uses try/catch and throws ErrorTraits AppError on failure.
 */

import apiClient from '../axios.config.js';
import ResponseTraits from '../../lib/traits/response.traits.js';
import ErrorTraits from '../../lib/traits/error.traits.js';
import { unwrapList } from '../lib/unwrapList.js';

/**
 * List message threads for the authenticated user.
 *
 * @endpoint GET /messages/threads
 * @param {object} [params]
 * @returns {Promise<{ items: object[], meta: object|null }>}
 */
export async function listThreads(params = {}) {
  try {
    const response = await apiClient.get('/messages/threads', { params });
    return unwrapList(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * Fetch thread detail with messages.
 *
 * @endpoint GET /messages/threads/:id
 * @param {number|string} id
 * @returns {Promise<object>}
 */
export async function getThread(id) {
  try {
    const response = await apiClient.get(`/messages/threads/${id}`);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * Send a message in a thread (JSON or multipart with attachment).
 *
 * @endpoint POST /messages/threads/:id/messages
 * @param {number|string} threadId
 * @param {{ body?: string, file?: File|null }} payload
 * @returns {Promise<object>}
 */
export async function sendMessage(threadId, payload = {}) {
  try {
    const { body, file } = payload;

    if (file) {
      const formData = new FormData();
      formData.append('attachment', file);
      if (body?.trim()) formData.append('body', body.trim());
      const response = await apiClient.post(`/messages/threads/${threadId}/messages`, formData, {
        headers: { 'Content-Type': undefined },
      });
      return ResponseTraits.unwrap(response.data);
    }

    const response = await apiClient.post(`/messages/threads/${threadId}/messages`, {
      body: body?.trim() ?? '',
    });
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * Open an existing thread or create one (landlord → student on a listing).
 *
 * @endpoint POST /messages/threads/open
 * @param {{ propertyId: number|string, studentId: number|string }} payload
 * @returns {Promise<object>}
 */
export async function openThread(payload) {
  try {
    const response = await apiClient.post('/messages/threads/open', payload);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * Mark all messages in a thread as read for the current user.
 *
 * @endpoint POST /messages/threads/:id/read
 * @param {number|string} threadId
 * @returns {Promise<object>}
 */
export async function markThreadRead(threadId) {
  try {
    const response = await apiClient.post(`/messages/threads/${threadId}/read`);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

const messagesService = {
  listThreads,
  openThread,
  getThread,
  sendMessage,
  markThreadRead,
};

export default messagesService;
