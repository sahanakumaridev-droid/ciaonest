import apiClient from '../axios.config.js';
import ResponseTraits from '../../traits/response.traits.js';
import ErrorTraits from '../../traits/error.traits.js';
import unwrapList from '../lib/unwrapList.js';

/**
 * @param {object} [params]
 */
export async function listBookings(params = {}) {
  try {
    const response = await apiClient.get('/bookings', { params });
    return unwrapList(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {number|string} id
 */
export async function getBooking(id) {
  try {
    const response = await apiClient.get(`/bookings/${id}`);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {{
 *   propertyId: number|string,
 *   note?: string,
 *   scheduledAt?: string|Date,
 *   label?: string,
 * }} payload
 */
export async function createBooking(payload) {
  try {
    const response = await apiClient.post('/bookings', payload);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {number|string} id
 * @param {{ status?: string, note?: string, scheduledAt?: string|Date, label?: string }} payload
 */
export async function updateBooking(id, payload) {
  try {
    const response = await apiClient.patch(`/bookings/${id}`, payload);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

const bookingsService = {
  listBookings,
  getBooking,
  createBooking,
  updateBooking,
};

export default bookingsService;
