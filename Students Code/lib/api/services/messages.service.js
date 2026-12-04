import apiClient from '../axios.config.js';
import ResponseTraits from '../../traits/response.traits.js';
import ErrorTraits from '../../traits/error.traits.js';
import unwrapList from '../lib/unwrapList.js';

/**
 * @param {object} [params]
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
 * @param {number|string} id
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
 * @param {{ propertyId: number|string, body?: string }} payload
 */
export async function createThread(payload) {
  try {
    const response = await apiClient.post('/messages/threads', payload);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {number|string} threadId
 * @param {{ body?: string, file?: File|null }} payload
 */
export async function sendMessage(threadId, payload = {}) {
  try {
    const { body, file } = payload;

    if (file) {
      const formData = new FormData();
      formData.append('attachment', file);
      if (body?.trim()) formData.append('body', body.trim());
      const response = await apiClient.post(
        `/messages/threads/${threadId}/messages`,
        formData,
        { headers: { 'Content-Type': undefined } },
      );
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
 * @param {number|string} threadId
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
  getThread,
  createThread,
  sendMessage,
  markThreadRead,
};

export default messagesService;
