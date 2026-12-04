import apiClient from '../axios.config.js';
import ResponseTraits from '../../lib/traits/response.traits.js';
import ErrorTraits from '../../lib/traits/error.traits.js';
import unwrapList from '../lib/unwrapList.js';

/**
 * @param {object} [params]
 */
export async function listReviews(params = {}) {
  try {
    const response = await apiClient.get('/reviews', {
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
export async function getReview(id) {
  try {
    const response = await apiClient.get(`/reviews/${id}`);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {number|string} id
 */
export async function removeReview(id) {
  try {
    const response = await apiClient.delete(`/reviews/${id}`);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {number|string} id
 */
export async function approveReview(id) {
  try {
    const response = await apiClient.post(`/reviews/${id}/approve`);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {number|string} id
 * @param {string} [flagReason]
 */
export async function rejectReview(id, flagReason) {
  try {
    const response = await apiClient.post(`/reviews/${id}/reject`, { flagReason });
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {number|string} id
 * @param {{ flagged: boolean, flagReason?: string|null }} payload
 */
export async function flagReview(id, payload) {
  try {
    const response = await apiClient.patch(`/reviews/${id}/flag`, payload);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

const reviewsService = {
  listReviews,
  getReview,
  removeReview,
  approveReview,
  rejectReview,
  flagReview,
};

export default reviewsService;
