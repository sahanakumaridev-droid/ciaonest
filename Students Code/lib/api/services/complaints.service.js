import apiClient from '../axios.config.js';
import ResponseTraits from '../../traits/response.traits.js';
import ErrorTraits from '../../traits/error.traits.js';
import unwrapList from '../lib/unwrapList.js';

/**
 * @param {object} [params]
 */
export async function listComplaints(params = {}) {
  try {
    const response = await apiClient.get('/complaints', { params });
    return unwrapList(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {object} payload
 */
export async function createComplaint(payload) {
  try {
    const response = await apiClient.post('/complaints', payload);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

const complaintsService = {
  listComplaints,
  createComplaint,
};

export default complaintsService;
