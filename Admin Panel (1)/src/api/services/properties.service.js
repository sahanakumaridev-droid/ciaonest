import apiClient from '../axios.config.js';
import ResponseTraits from '../../lib/traits/response.traits.js';
import ErrorTraits from '../../lib/traits/error.traits.js';
import unwrapList from '../lib/unwrapList.js';

/**
 * @param {object} [params]
 */
export async function listProperties(params = {}) {
  try {
    const response = await apiClient.get('/properties', {
      params: { paginated: params.paginated ?? 'false', ...params },
    });
    return unwrapList(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {number|string} id
 */
export async function getProperty(id) {
  try {
    const response = await apiClient.get(`/properties/${id}`);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {number|string} id
 */
export async function approveProperty(id) {
  try {
    const response = await apiClient.post(`/properties/${id}/approve`);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {number|string} id
 * @param {string} rejectionReason
 */
export async function rejectProperty(id, rejectionReason) {
  try {
    const response = await apiClient.post(`/properties/${id}/reject`, { rejectionReason });
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {number|string} id
 */
export async function dismissPropertyReport(id) {
  try {
    const response = await apiClient.post(`/properties/${id}/dismiss-report`);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * Listings with student reports awaiting admin verification.
 */
export async function listPropertyReportQueue() {
  try {
    const response = await apiClient.get('/properties/report-queue');
    return unwrapList(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {number|string} id
 * @param {number|string} studentId
 */
export async function verifyPropertyReport(id, studentId) {
  try {
    const response = await apiClient.post(`/properties/${id}/reports/${studentId}/verify`);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {number|string} id
 * @param {number|string} studentId
 */
export async function dismissPendingPropertyReport(id, studentId) {
  try {
    const response = await apiClient.post(`/properties/${id}/reports/${studentId}/dismiss`);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {number|string} id
 * @param {boolean} isFeatured
 */
export async function setPropertyFeatured(id, isFeatured) {
  try {
    const response = await apiClient.patch(`/properties/${id}/feature`, { isFeatured });
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {number|string} id
 */
export async function archiveProperty(id) {
  try {
    const response = await apiClient.post(`/properties/${id}/archive`);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {number|string} id
 */
export async function deleteProperty(id) {
  try {
    await apiClient.delete(`/properties/${id}`);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

const propertiesService = {
  listProperties,
  getProperty,
  approveProperty,
  rejectProperty,
  dismissPropertyReport,
  listPropertyReportQueue,
  verifyPropertyReport,
  dismissPendingPropertyReport,
  setPropertyFeatured,
  archiveProperty,
  deleteProperty,
};

export default propertiesService;
