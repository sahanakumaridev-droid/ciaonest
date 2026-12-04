import apiClient from '../axios.config.js';
import ResponseTraits from '../../lib/traits/response.traits.js';
import ErrorTraits from '../../lib/traits/error.traits.js';
import unwrapList from '../lib/unwrapList.js';

/**
 * @param {object} [params]
 */
export async function listAreas(params = {}) {
  try {
    const response = await apiClient.get('/areas', {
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
export async function getArea(id) {
  try {
    const response = await apiClient.get(`/areas/${id}`);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {object} payload
 */
export async function createArea(payload) {
  try {
    const response = await apiClient.post('/areas', payload);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {number|string} id
 * @param {object} payload
 */
export async function updateArea(id, payload) {
  try {
    const response = await apiClient.patch(`/areas/${id}`, payload);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {number|string} id
 */
export async function deleteArea(id) {
  try {
    await apiClient.delete(`/areas/${id}`);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {number|string} id
 * @param {File} file
 */
export async function uploadAreaThumbnail(id, file) {
  try {
    const form = new FormData();
    form.append('image', file);
    const response = await apiClient.post(`/areas/${id}/thumbnail`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

const areasService = {
  listAreas,
  getArea,
  createArea,
  updateArea,
  deleteArea,
  uploadAreaThumbnail,
};

export default areasService;
