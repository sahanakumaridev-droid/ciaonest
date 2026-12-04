import apiClient from '../axios.config.js';
import ResponseTraits from '../../lib/traits/response.traits.js';
import ErrorTraits from '../../lib/traits/error.traits.js';
import unwrapList from '../lib/unwrapList.js';

/**
 * @param {object} [params]
 */
export async function listLeads(params = {}) {
  try {
    const response = await apiClient.get('/leads', {
      params: { paginated: 'false', ...params },
    });
    return unwrapList(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {number|string} id
 * @param {'NEW'|'CONTACTED'|'CLOSED'} status
 */
export async function updateLeadStatus(id, status) {
  try {
    const response = await apiClient.patch(`/leads/${id}`, { status });
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

const leadsService = {
  listLeads,
  updateLeadStatus,
};

export default leadsService;
