import apiClient from '../axios.config.js';
import ResponseTraits from '../../traits/response.traits.js';
import ErrorTraits from '../../traits/error.traits.js';
import unwrapList from '../lib/unwrapList.js';

/**
 * @param {object} [params]
 */
export async function listBlogs(params = {}) {
  try {
    const response = await apiClient.get('/blogs', {
      params: { status: 'ACTIVE', paginated: 'false', ...params },
    });
    return unwrapList(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {string} slug
 */
export async function getBlogBySlug(slug) {
  try {
    const response = await apiClient.get(`/blogs/slug/${encodeURIComponent(slug)}`);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

const blogsService = {
  listBlogs,
  getBlogBySlug,
};

export default blogsService;
