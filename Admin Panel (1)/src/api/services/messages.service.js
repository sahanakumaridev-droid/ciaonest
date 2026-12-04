import apiClient from '../axios.config.js';
import ResponseTraits from '../../lib/traits/response.traits.js';
import ErrorTraits from '../../lib/traits/error.traits.js';
import unwrapList from '../lib/unwrapList.js';

/**
 * @param {object} [params]
 */
export async function listThreads(params = {}) {
  try {
    const response = await apiClient.get('/messages/threads', {
      params: { paginated: 'false', ...params },
    });
    return unwrapList(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {number|string} threadId
 */
export async function getThread(threadId) {
  try {
    const response = await apiClient.get(`/messages/threads/${threadId}`);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

const messagesService = {
  listThreads,
  getThread,
};

export default messagesService;
