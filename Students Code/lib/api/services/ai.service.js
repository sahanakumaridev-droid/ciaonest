import apiClient from '../axios.config.js';
import ResponseTraits from '../../traits/response.traits.js';
import ErrorTraits from '../../traits/error.traits.js';

/**
 * @param {object} filters
 */
export async function recommendListings(filters) {
  try {
    const response = await apiClient.post('/ai/recommendations', filters);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {{ message: string, history?: Array<{ role: string, content: string }> }} payload
 */
export async function sendChatMessage(payload) {
  try {
    const response = await apiClient.post('/ai/chat', payload);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}
