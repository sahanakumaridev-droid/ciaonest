import apiClient from '../axios.config.js';
import ResponseTraits from '../../lib/traits/response.traits.js';
import ErrorTraits from '../../lib/traits/error.traits.js';
import unwrapList from '../lib/unwrapList.js';

/**
 * @param {object} [params]
 */
export async function listCoupons(params = {}) {
  try {
    const response = await apiClient.get('/coupons', { params: { paginated: 'false', ...params } });
    return unwrapList(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {number|string} id
 */
export async function getCoupon(id) {
  try {
    const response = await apiClient.get(`/coupons/${id}`);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {object} payload
 */
export async function createCoupon(payload) {
  try {
    const response = await apiClient.post('/coupons', payload);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {number|string} id
 * @param {object} payload
 */
export async function updateCoupon(id, payload) {
  try {
    const response = await apiClient.patch(`/coupons/${id}`, payload);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

const couponsService = {
  listCoupons,
  getCoupon,
  createCoupon,
  updateCoupon,
};

export default couponsService;
