import apiClient from '../axios.config.js';
import ErrorTraits from '../../traits/error.traits.js';
import unwrapList from '../lib/unwrapList.js';

/**
 * @param {object} [params]
 */
export async function listAreas(params = {}) {
  try {
    const response = await apiClient.get('/areas', {
      params: { paginated: 'false', ...params },
    });
    return unwrapList(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

const areasService = {
  listAreas,
};

export default areasService;
