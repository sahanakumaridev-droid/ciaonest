import apiClient from '../axios.config.js';
import ResponseTraits from '../../traits/response.traits.js';
import ErrorTraits from '../../traits/error.traits.js';
import unwrapList from '../lib/unwrapList.js';

/**
 * @param {object} [params]
 */
export async function listProperties(params = {}) {
  try {
    const response = await apiClient.get('/properties', { params });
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
 * @param {string} slug
 */
export async function getPropertyBySlug(slug) {
  try {
    const response = await apiClient.get(`/properties/slug/${encodeURIComponent(slug)}`);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {object} [params]
 */
export async function listSaved(params = { paginated: 'false' }) {
  try {
    const response = await apiClient.get('/properties/saved', { params });
    return unwrapList(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {number|string} propertyId
 */
export async function saveProperty(propertyId) {
  try {
    const response = await apiClient.post(`/properties/${propertyId}/save`);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {number|string} propertyId
 */
export async function unsaveProperty(propertyId) {
  try {
    const response = await apiClient.delete(`/properties/${propertyId}/save`);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {number|string} propertyId
 * @param {{ reason: string }} payload
 */
export async function reportProperty(propertyId, payload) {
  try {
    const response = await apiClient.post(`/properties/${propertyId}/report`, payload);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

const propertiesService = {
  listProperties,
  getProperty,
  getPropertyBySlug,
  listSaved,
  saveProperty,
  unsaveProperty,
  reportProperty,
};

export default propertiesService;
