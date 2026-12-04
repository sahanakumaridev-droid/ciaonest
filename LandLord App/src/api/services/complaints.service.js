/**
 * Complaints API service — list, detail, add response.
 * Each function uses try/catch and throws ErrorTraits AppError on failure.
 */

import apiClient from '../axios.config.js';
import ResponseTraits from '../../lib/traits/response.traits.js';
import ErrorTraits from '../../lib/traits/error.traits.js';
import { unwrapList } from '../lib/unwrapList.js';

/**
 * List complaints for the authenticated landlord.
 *
 * @endpoint GET /complaints
 * @param {object} [params]
 * @returns {Promise<{ items: object[], meta: object|null }>}
 */
export async function list(params = {}) {
  try {
    const response = await apiClient.get('/complaints', { params });
    return unwrapList(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * Fetch complaint with responses.
 *
 * @endpoint GET /complaints/:id
 * @param {number|string} id
 * @returns {Promise<object>}
 */
export async function getById(id) {
  try {
    const response = await apiClient.get(`/complaints/${id}`);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * Add a response to a complaint.
 *
 * @endpoint POST /complaints/:id/responses
 * @param {number|string} id
 * @param {{ body: string }} payload
 * @returns {Promise<{ data: object, message: string|null }>}
 */
export async function addResponse(id, payload) {
  try {
    const response = await apiClient.post(`/complaints/${id}/responses`, payload);
    return ResponseTraits.unwrapWithMessage(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

const complaintsService = {
  list,
  getById,
  addResponse,
};

export default complaintsService;
