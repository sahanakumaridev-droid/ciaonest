import apiClient from '../axios.config.js';
import ResponseTraits from '../../traits/response.traits.js';
import ErrorTraits from '../../traits/error.traits.js';

/**
 * Parse a natural-language housing search into structured filters.
 *
 * @param {string} prompt
 */
export async function parseAiSearch(prompt) {
  try {
    const response = await apiClient.post('/search/parse', { prompt });
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}
