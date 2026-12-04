import apiClient from '../axios.config.js';
import ErrorTraits from '../../lib/traits/error.traits.js';
import ResponseTraits from '../../lib/traits/response.traits.js';
import unwrapList from '../lib/unwrapList.js';

/**
 * @param {object} [params] — cityId, isActive, search, paginated
 */
export async function listAreas(params = {}) {
  try {
    const response = await apiClient.get('/areas', {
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
export async function createArea(payload) {
  try {
    const response = await apiClient.post('/areas', payload);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

const areasService = {
  listAreas,
  createArea,
};

export default areasService;
