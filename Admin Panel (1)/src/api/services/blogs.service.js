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
  if (files.coverImage) formData.append('coverImage', files.coverImage);
  return formData;
}

/**
 * @param {object} [params]
 */
export async function listBlogs(params = {}) {
  try {
    const response = await apiClient.get('/blogs', { params: { paginated: 'false', ...params } });
    return unwrapList(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {number|string} id
 */
export async function getBlog(id) {
  try {
    const response = await apiClient.get(`/blogs/${id}`);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {object} payload
 * @param {{ coverImage?: File }} [files]
 */
export async function createBlog(payload, files = {}) {
  try {
    const hasFiles = Boolean(files.coverImage);
    const body = hasFiles ? buildFormData(payload, files) : payload;
    const response = await apiClient.post('/blogs', body, hasFiles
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
 * @param {{ coverImage?: File }} [files]
 */
export async function updateBlog(id, payload, files = {}) {
  try {
    const hasFiles = Boolean(files.coverImage);
    const body = hasFiles ? buildFormData(payload, files) : payload;
    const response = await apiClient.patch(`/blogs/${id}`, body, hasFiles
      ? { headers: { 'Content-Type': undefined } }
      : undefined);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

const blogsService = {
  listBlogs,
  getBlog,
  createBlog,
  updateBlog,
};

export default blogsService;
