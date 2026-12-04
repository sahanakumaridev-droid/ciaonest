import apiClient from '../axios.config.js';
import ErrorTraits from '../../lib/traits/error.traits.js';
import ResponseTraits from '../../lib/traits/response.traits.js';
import unwrapList from '../lib/unwrapList.js';

/**
 * @param {object} [params] — cityId, isActive, paginated
 */
export async function listUniversities(params = {}) {
  try {
    const response = await apiClient.get('/universities', {
      params: { paginated: 'false', isActive: 'true', ...params },
    });
    return unwrapList(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {object} payload
 */
export async function createUniversity(payload) {
  try {
    const response = await apiClient.post('/universities', payload);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

const universitiesService = {
  listUniversities,
  createUniversity,
};

export default universitiesService;
