import apiClient from '../axios.config.js';
import ResponseTraits from '../../lib/traits/response.traits.js';
import ErrorTraits from '../../lib/traits/error.traits.js';
import unwrapList from '../lib/unwrapList.js';

/**
 * @param {object} [params]
 */
export async function listLandlords(params = {}) {
  try {
    const response = await apiClient.get('/landlords', {
      params: { paginated: 'false', ...params },
    });
    return unwrapList(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {number|string} userId
 */
export async function getLandlord(userId) {
  try {
    const response = await apiClient.get(`/landlords/${userId}`);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {number|string} userId
 * @param {'ACTIVE'|'PENDING'|'SUSPENDED'} status
 */
export async function updateLandlordStatus(userId, status) {
  try {
    const response = await apiClient.patch(`/landlords/${userId}/status`, { status });
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {number|string} userId
 */
export async function approveVerification(userId) {
  try {
    const response = await apiClient.post(`/landlords/${userId}/verification/approve`);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {number|string} userId
 * @param {string} rejectionReason
 */
export async function rejectVerification(userId, rejectionReason) {
  try {
    const response = await apiClient.post(`/landlords/${userId}/verification/reject`, {
      rejectionReason,
    });
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * Permanently delete a landlord account and related listings (hard delete).
 * @param {number|string} userId
 */
export async function deleteLandlord(userId) {
  try {
    const response = await apiClient.delete(`/landlords/${userId}`);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

const landlordsService = {
  listLandlords,
  getLandlord,
  updateLandlordStatus,
  approveVerification,
  rejectVerification,
  deleteLandlord,
};

export default landlordsService;
