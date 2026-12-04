import apiClient from '../axios.config.js';
import ResponseTraits from '../../traits/response.traits.js';
import ErrorTraits from '../../traits/error.traits.js';

/**
 * @param {{ code: string }} payload
 */
export async function validateCoupon(payload) {
  try {
    const response = await apiClient.post('/coupons/validate', payload);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {number|string} couponId
 * @param {{ propertyId?: number }} [payload]
 */
export async function redeemCoupon(couponId, payload = {}) {
  try {
    const response = await apiClient.post(`/coupons/${couponId}/redeem`, payload);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

const couponsService = {
  validateCoupon,
  redeemCoupon,
};

export default couponsService;
