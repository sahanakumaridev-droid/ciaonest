/**
 * Bookings API service — student inquiries and viewing requests on landlord properties.
 * Each function uses try/catch and throws ErrorTraits AppError on failure.
 */

import apiClient from '../axios.config.js';
import ResponseTraits from '../../lib/traits/response.traits.js';
import ErrorTraits from '../../lib/traits/error.traits.js';
import { unwrapList } from '../lib/unwrapList.js';

/**
 * List bookings for the authenticated landlord.
 *
 * @endpoint GET /bookings
 * @param {object} [params] - status, propertyId, paginated
 * @returns {Promise<{ items: object[], meta: object|null }>}
 */
export async function list(params = {}) {
  try {
    const response = await apiClient.get('/bookings', { params });
    return unwrapList(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * Fetch a single booking.
 *
 * @endpoint GET /bookings/:id
 * @param {number|string} id
 * @returns {Promise<object>}
 */
export async function getById(id) {
  try {
    const response = await apiClient.get(`/bookings/${id}`);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * Update booking status, schedule, or notes.
 *
 * @endpoint PATCH /bookings/:id
 * @param {number|string} id
 * @param {object} payload
 * @returns {Promise<{ data: object, message: string|null }>}
 */
export async function update(id, payload) {
  try {
    const response = await apiClient.patch(`/bookings/${id}`, payload);
    return ResponseTraits.unwrapWithMessage(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * Mark a completed viewing as booked and reduce property vacancy.
 *
 * @endpoint POST /bookings/:id/mark-booked
 * @param {number|string} id
 * @param {{ roomsBooked?: number }} [payload]
 * @returns {Promise<{ data: object, message: string|null }>}
 */
export async function markBooked(id, payload = {}) {
  try {
    const response = await apiClient.post(`/bookings/${id}/mark-booked`, payload);
    return ResponseTraits.unwrapWithMessage(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

const bookingsService = {
  list,
  getById,
  update,
  markBooked,
};

export default bookingsService;
