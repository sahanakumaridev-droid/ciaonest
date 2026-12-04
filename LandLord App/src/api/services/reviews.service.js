/**
 * Reviews API service — list and landlord reply.
 * Each function uses try/catch and throws ErrorTraits AppError on failure.
 */

import apiClient from '../axios.config.js';
import ResponseTraits from '../../lib/traits/response.traits.js';
import ErrorTraits from '../../lib/traits/error.traits.js';
import { unwrapList } from '../lib/unwrapList.js';

/**
 * List reviews (landlord: own properties).
 *
 * @endpoint GET /reviews
 * @param {object} [params]
 * @returns {Promise<{ items: object[], meta: object|null }>}
 */
export async function list(params = {}) {
  try {
    const response = await apiClient.get('/reviews', { params });
    return unwrapList(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * Fetch a single review.
 *
 * @endpoint GET /reviews/:id
 * @param {number|string} id
 * @returns {Promise<object>}
 */
export async function getById(id) {
  try {
    const response = await apiClient.get(`/reviews/${id}`);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * Post public landlord reply to an approved review.
 *
 * @endpoint PATCH /reviews/:id/reply
 * @param {number|string} id
 * @param {{ landlordReply: string }} payload
 * @returns {Promise<{ data: object, message: string|null }>}
 */
export async function reply(id, payload) {
  try {
    const response = await apiClient.patch(`/reviews/${id}/reply`, payload);
    return ResponseTraits.unwrapWithMessage(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

const reviewsService = {
  list,
  getById,
  reply,
};

export default reviewsService;
