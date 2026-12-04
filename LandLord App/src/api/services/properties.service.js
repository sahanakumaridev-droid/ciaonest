/**
 * Property listings API service — CRUD, submit, archive, analytics.
 * Each function uses try/catch and throws ErrorTraits AppError on failure.
 */

import apiClient from '../axios.config.js';
import ResponseTraits from '../../lib/traits/response.traits.js';
import ErrorTraits from '../../lib/traits/error.traits.js';
import { unwrapList } from '../lib/unwrapList.js';

/**
 * List properties for the authenticated landlord.
 *
 * @endpoint GET /properties
 * @param {object} [params] - status, city, propertyType, search, page, limit, paginated
 * @returns {Promise<{ items: object[], meta: object|null }>}
 */
export async function list(params = {}) {
  try {
    const response = await apiClient.get('/properties', { params });
    return unwrapList(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * Fetch a single property by id.
 *
 * @endpoint GET /properties/:id
 * @param {number|string} id
 * @returns {Promise<object>}
 */
export async function getById(id) {
  try {
    const response = await apiClient.get(`/properties/${id}`);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * Create a new property listing (starts as DRAFT).
 *
 * @endpoint POST /properties
 * @param {object} payload
 * @returns {Promise<object>}
 */
export async function create(payload) {
  try {
    const response = await apiClient.post('/properties', payload);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * Update property fields.
 *
 * @endpoint PATCH /properties/:id
 * @param {number|string} id
 * @param {object} payload
 * @returns {Promise<{ data: object, message: string|null }>}
 */
export async function update(id, payload) {
  try {
    const response = await apiClient.patch(`/properties/${id}`, payload);
    return ResponseTraits.unwrapWithMessage(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * Submit draft listing for admin review.
 *
 * @endpoint POST /properties/:id/submit
 * @param {number|string} id
 * @returns {Promise<{ data: object, message: string|null }>}
 */
export async function submit(id) {
  try {
    const response = await apiClient.post(`/properties/${id}/submit`);
    return ResponseTraits.unwrapWithMessage(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * Archive a listing.
 *
 * @endpoint POST /properties/:id/archive
 * @param {number|string} id
 * @returns {Promise<{ data: object, message: string|null }>}
 */
export async function archive(id) {
  try {
    const response = await apiClient.post(`/properties/${id}/archive`);
    return ResponseTraits.unwrapWithMessage(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * Permanently delete a listing.
 *
 * @endpoint DELETE /properties/:id
 * @param {number|string} id
 */
export async function remove(id) {
  try {
    await apiClient.delete(`/properties/${id}`);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * Property analytics for landlord dashboard.
 *
 * @endpoint GET /properties/:id/analytics
 * @param {number|string} id
 * @param {{ days?: number }} [params]
 * @returns {Promise<object>}
 */
export async function analytics(id, params = {}) {
  try {
    const response = await apiClient.get(`/properties/${id}/analytics`, { params });
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * Upload property images (multipart, field: images).
 *
 * @endpoint POST /properties/:id/media
 * @param {number|string} id
 * @param {File[]} files
 * @returns {Promise<object>}
 */
export async function uploadMedia(id, files) {
  try {
    const formData = new FormData();
    for (const file of files) {
      formData.append('images', file);
    }
    const response = await apiClient.post(`/properties/${id}/media`, formData, {
      headers: { 'Content-Type': undefined },
    });
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * Upload property videos (multipart, field: videos).
 *
 * @endpoint POST /properties/:id/video
 * @param {number|string} id
 * @param {File[]} files
 * @returns {Promise<object>}
 */
export async function uploadVideo(id, files) {
  try {
    const formData = new FormData();
    for (const file of files) {
      formData.append('videos', file);
    }
    const response = await apiClient.post(`/properties/${id}/video`, formData, {
      headers: { 'Content-Type': undefined },
    });
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * Reorder property images or videos.
 *
 * @endpoint PATCH /properties/:id/media/order
 * @param {number|string} id
 * @param {number[]} mediaIds
 * @param {'IMAGE'|'VIDEO'} [type='IMAGE']
 * @returns {Promise<object>}
 */
export async function reorderMedia(id, mediaIds, type = 'IMAGE') {
  try {
    const response = await apiClient.patch(`/properties/${id}/media/order`, { mediaIds, type });
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * Remove a property image.
 *
 * @endpoint DELETE /properties/:id/media/:mediaId
 * @param {number|string} id
 * @param {number|string} mediaId
 */
export async function deleteMedia(id, mediaId) {
  try {
    await apiClient.delete(`/properties/${id}/media/${mediaId}`);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * Organize raw landlord notes into listing fields.
 * @endpoint POST /ai/listings/organize
 * @param {string} rawText
 */
export async function organizeListing(rawText) {
  try {
    const response = await apiClient.post('/ai/listings/organize', { rawText });
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

const propertiesService = {
  list,
  getById,
  create,
  update,
  submit,
  archive,
  remove,
  analytics,
  uploadMedia,
  uploadVideo,
  reorderMedia,
  deleteMedia,
  organizeListing,
};

export default propertiesService;
