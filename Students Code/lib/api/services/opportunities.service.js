import apiClient from '../axios.config.js';
import ResponseTraits from '../../traits/response.traits.js';
import ErrorTraits from '../../traits/error.traits.js';
import unwrapList from '../lib/unwrapList.js';

/**
 * @param {object} [params]
 */
export async function listOpportunities(params = {}) {
  try {
    const response = await apiClient.get('/opportunities', { params });
    return unwrapList(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {number|string} id
 */
export async function getOpportunity(id) {
  try {
    const response = await apiClient.get(`/opportunities/${id}`);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {number|string} id
 */
export async function saveOpportunity(id) {
  try {
    const response = await apiClient.post(`/opportunities/${id}/save`);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {number|string} id
 */
export async function unsaveOpportunity(id) {
  try {
    const response = await apiClient.delete(`/opportunities/${id}/save`);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {object} [params]
 */
export async function listSavedOpportunities(params = {}) {
  try {
    const response = await apiClient.get('/opportunities/saved', { params });
    return unwrapList(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {number|string} id
 */
export async function recordOpportunityClick(id) {
  try {
    const response = await apiClient.post(`/opportunities/${id}/click`);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {number|string} id
 */
export async function recordOpportunityDownload(id) {
  try {
    const response = await apiClient.post(`/opportunities/${id}/download`);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {object} payload
 */
export async function submitOpportunitySuggestion(payload) {
  try {
    const response = await apiClient.post('/opportunities/submissions', payload);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {object} [params]
 */
export async function listMyOpportunitySubmissions(params = {}) {
  try {
    const response = await apiClient.get('/opportunities/submissions/me', { params });
    return unwrapList(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

const opportunitiesService = {
  listOpportunities,
  getOpportunity,
  saveOpportunity,
  unsaveOpportunity,
  listSavedOpportunities,
  recordOpportunityClick,
  recordOpportunityDownload,
  submitOpportunitySuggestion,
  listMyOpportunitySubmissions,
};

export default opportunitiesService;
