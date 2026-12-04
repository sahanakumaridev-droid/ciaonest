import apiClient from '../axios.config.js';
import ErrorTraits from '../../lib/traits/error.traits.js';
import ResponseTraits from '../../lib/traits/response.traits.js';
import unwrapList from '../lib/unwrapList.js';

/**
 * @param {object} [params]
 */
export async function listUniversities(params = {}) {
  try {
    const response = await apiClient.get('/universities', {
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
export async function getUniversity(id) {
  try {
    const response = await apiClient.get(`/universities/${id}`);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {object} payload
 */
export async function createUniversity(payload) {
  try {
    const response = await apiClient.post('/universities', payload);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {number|string} id
 * @param {object} payload
 */
export async function updateUniversity(id, payload) {
  try {
    const response = await apiClient.patch(`/universities/${id}`, payload);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {number|string} id
 */
export async function deleteUniversity(id) {
  try {
    await apiClient.delete(`/universities/${id}`);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {number|string} id
 * @param {File} file
 * @param {{ applyAccent?: boolean }} [opts]
 */
export async function uploadUniversityLogo(id, file, opts = {}) {
  try {
    const form = new FormData();
    form.append('image', file);
    const response = await apiClient.post(`/universities/${id}/logo`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
      params: opts.applyAccent === false ? { applyAccent: 'false' } : undefined,
    });
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {number|string} id
 * @param {File} file
 */
export async function uploadUniversityThumbnail(id, file) {
  try {
    const form = new FormData();
    form.append('image', file);
    const response = await apiClient.post(`/universities/${id}/thumbnail`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {number|string} id
 */
export async function detectUniversityAccent(id) {
  try {
    const response = await apiClient.post(`/universities/${id}/detect-accent`);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

const universitiesService = {
  listUniversities,
  getUniversity,
  createUniversity,
  updateUniversity,
  deleteUniversity,
  uploadUniversityLogo,
  uploadUniversityThumbnail,
  detectUniversityAccent,
};

export default universitiesService;
