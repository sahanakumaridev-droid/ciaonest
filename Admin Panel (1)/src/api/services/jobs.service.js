import apiClient from '../axios.config.js';
import ResponseTraits from '../../lib/traits/response.traits.js';
import ErrorTraits from '../../lib/traits/error.traits.js';
import unwrapList from '../lib/unwrapList.js';

/**
 * @param {object} [params]
 */
export async function listJobs(params = {}) {
  try {
    const response = await apiClient.get('/jobs', { params: { paginated: 'false', ...params } });
    return unwrapList(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {number|string} id
 */
export async function getJob(id) {
  try {
    const response = await apiClient.get(`/jobs/${id}`);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {object} payload
 */
export async function createJob(payload) {
  try {
    const response = await apiClient.post('/jobs', payload);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {number|string} id
 * @param {object} payload
 */
export async function updateJob(id, payload) {
  try {
    const response = await apiClient.patch(`/jobs/${id}`, payload);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {object} [params]
 */
export async function listJobApplications(params = {}) {
  try {
    const response = await apiClient.get('/jobs/applications', {
      params: { paginated: 'false', ...params },
    });
    return unwrapList(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {number|string} id
 * @param {object} payload
 */
export async function updateJobApplication(id, payload) {
  try {
    const response = await apiClient.patch(`/jobs/applications/${id}`, payload);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

const jobsService = {
  listJobs,
  getJob,
  createJob,
  updateJob,
  listJobApplications,
  updateJobApplication,
};

export default jobsService;
