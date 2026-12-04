import apiClient from '../axios.config.js';
import ResponseTraits from '../../lib/traits/response.traits.js';
import ErrorTraits from '../../lib/traits/error.traits.js';
import unwrapList from '../lib/unwrapList.js';

/**
 * @param {object} [params]
 */
export async function listReferrals(params = {}) {
  try {
    const response = await apiClient.get('/referrals', { params: { paginated: 'false', ...params } });
    return unwrapList(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

const referralsService = {
  listReferrals,
};

export default referralsService;
