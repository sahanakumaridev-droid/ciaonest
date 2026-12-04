import apiClient from '../axios.config.js';
import ResponseTraits from '../../lib/traits/response.traits.js';
import ErrorTraits from '../../lib/traits/error.traits.js';
import unwrapList from '../lib/unwrapList.js';

function appendFormField(formData, key, value) {
  if (value === undefined || value === null) return;
  if (key === 'tags' && Array.isArray(value)) {
    formData.append(key, JSON.stringify(value));
    return;
  }
  if (typeof value === 'boolean') {
    formData.append(key, value ? 'true' : 'false');
    return;
  }
  formData.append(key, String(value));
}

function buildFormData(payload = {}, files = {}) {
  const formData = new FormData();
  for (const [key, value] of Object.entries(payload)) {
    appendFormField(formData, key, value);
  }
  if (files.attachment) formData.append('attachment', files.attachment);
  if (files.coverImage) formData.append('coverImage', files.coverImage);
  return formData;
}

/**
 * @param {object} [params]
 */
export async function listOpportunities(params = {}) {
  try {
    const response = await apiClient.get('/opportunities', { params: { paginated: 'false', ...params } });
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
 * @param {object} payload
 * @param {{ attachment?: File, coverImage?: File }} [files]
 */
export async function createOpportunity(payload, files = {}) {
  try {
    const hasFiles = files.attachment || files.coverImage;
    const body = hasFiles ? buildFormData(payload, files) : payload;
    const response = await apiClient.post('/opportunities', body, hasFiles
      ? { headers: { 'Content-Type': undefined } }
      : undefined);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {number|string} id
 * @param {object} payload
 * @param {{ attachment?: File, coverImage?: File }} [files]
 */
export async function updateOpportunity(id, payload, files = {}) {
  try {
    const hasFiles = files.attachment || files.coverImage;
    const body = hasFiles ? buildFormData(payload, files) : payload;
    const response = await apiClient.patch(`/opportunities/${id}`, body, hasFiles
      ? { headers: { 'Content-Type': undefined } }
      : undefined);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

const opportunitiesService = {
  listOpportunities,
  getOpportunity,
  createOpportunity,
  updateOpportunity,
};

export default opportunitiesService;
