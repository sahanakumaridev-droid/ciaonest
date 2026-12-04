import apiClient from '../axios.config.js';
import ResponseTraits from '../../lib/traits/response.traits.js';
import ErrorTraits from '../../lib/traits/error.traits.js';
import unwrapList from '../lib/unwrapList.js';

/**
 * @param {object} [params]
 */
export async function listHomeTestimonials(params = {}) {
  try {
    const response = await apiClient.get('/home-testimonials', {
      params: { paginated: 'false', ...params },
    });
    return unwrapList(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {object} payload
 */
export async function createHomeTestimonial(payload) {
  try {
    const response = await apiClient.post('/home-testimonials', payload);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {number|string} id
 * @param {object} payload
 */
export async function updateHomeTestimonial(id, payload) {
  try {
    const response = await apiClient.patch(`/home-testimonials/${id}`, payload);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {number|string} id
 */
export async function deleteHomeTestimonial(id) {
  try {
    await apiClient.delete(`/home-testimonials/${id}`);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {number|string} id
 * @param {File} file
 */
export async function uploadHomeTestimonialAvatar(id, file) {
  try {
    const form = new FormData();
    form.append('image', file);
    const response = await apiClient.post(`/home-testimonials/${id}/avatar`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

const homeTestimonialsService = {
  listHomeTestimonials,
  createHomeTestimonial,
  updateHomeTestimonial,
  deleteHomeTestimonial,
  uploadHomeTestimonialAvatar,
};

export default homeTestimonialsService;
