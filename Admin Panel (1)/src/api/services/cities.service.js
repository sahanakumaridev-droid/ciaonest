import apiClient from '../axios.config.js';
import ResponseTraits from '../../lib/traits/response.traits.js';
import ErrorTraits from '../../lib/traits/error.traits.js';
import unwrapList from '../lib/unwrapList.js';

/**
 * @param {object} [params]
 */
export async function listCities(params = {}) {
  try {
    const response = await apiClient.get('/cities', {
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
export async function getCity(id) {
  try {
    const response = await apiClient.get(`/cities/${id}`);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {object} payload
 */
export async function createCity(payload) {
  try {
    const response = await apiClient.post('/cities', payload);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {number|string} id
 * @param {object} payload
 */
export async function updateCity(id, payload) {
  try {
    const response = await apiClient.patch(`/cities/${id}`, payload);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {number|string} id
 */
export async function deleteCity(id) {
  try {
    await apiClient.delete(`/cities/${id}`);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {number|string} id
 * @param {File} file
 */
export async function uploadCityThumbnail(id, file) {
  try {
    const form = new FormData();
    form.append('image', file);
    const response = await apiClient.post(`/cities/${id}/thumbnail`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

const citiesService = {
  listCities,
  getCity,
  createCity,
  updateCity,
  deleteCity,
  uploadCityThumbnail,
};

export default citiesService;
