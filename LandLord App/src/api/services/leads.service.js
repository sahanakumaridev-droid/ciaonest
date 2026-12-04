/**
 * Leads API service — inbox list and status updates.
 * Each function uses try/catch and throws ErrorTraits AppError on failure.
 */

import apiClient from '../axios.config.js';
import ResponseTraits from '../../lib/traits/response.traits.js';
import ErrorTraits from '../../lib/traits/error.traits.js';
import { unwrapList } from '../lib/unwrapList.js';

/**
 * List leads for the authenticated landlord.
 *
 * @endpoint GET /leads
 * @param {object} [params] - status, channel, propertyId, paginated
 * @returns {Promise<{ items: object[], meta: object|null }>}
 */
export async function list(params = {}) {
  try {
    const response = await apiClient.get('/leads', { params });
    return unwrapList(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * Fetch a single lead.
 *
 * @endpoint GET /leads/:id
 * @param {number|string} id
 * @returns {Promise<object>}
 */
export async function getById(id) {
  try {
    const response = await apiClient.get(`/leads/${id}`);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * Update lead status (NEW → CONTACTED → CLOSED).
 *
 * @endpoint PATCH /leads/:id
 * @param {number|string} id
 * @param {{ status: 'NEW'|'CONTACTED'|'CLOSED' }} payload
 * @returns {Promise<{ data: object, message: string|null }>}
 */
export async function updateStatus(id, payload) {
  try {
    const response = await apiClient.patch(`/leads/${id}`, payload);
    return ResponseTraits.unwrapWithMessage(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

const leadsService = {
  list,
  getById,
  updateStatus,
};

export default leadsService;
