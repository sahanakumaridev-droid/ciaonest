import apiClient from '../axios.config.js';
import ResponseTraits from '../../lib/traits/response.traits.js';
import ErrorTraits from '../../lib/traits/error.traits.js';
import unwrapList from '../lib/unwrapList.js';

/**
 * @param {object} [params]
 */
export async function listComplaints(params = {}) {
  try {
    const response = await apiClient.get('/complaints', {
      params: { paginated: 'false', ...params },
    });
    return unwrapList(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {number|string} id
 */
export async function getComplaint(id) {
  try {
    const response = await apiClient.get(`/complaints/${id}`);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {number|string} id
 * @param {{ status?: string, priority?: string }} payload
 */
export async function updateComplaint(id, payload) {
  try {
    const response = await apiClient.patch(`/complaints/${id}`, payload);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {number|string} id
 * @param {{ body: string, isInternal?: boolean }} payload
 */
export async function addComplaintResponse(id, payload) {
  try {
    const response = await apiClient.post(`/complaints/${id}/responses`, payload);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

const complaintsService = {
  listComplaints,
  getComplaint,
  updateComplaint,
  addComplaintResponse,
};

export default complaintsService;
