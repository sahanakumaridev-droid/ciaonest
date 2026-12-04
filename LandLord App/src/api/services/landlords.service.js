/**
 * Landlord profile API service — profile CRUD and verification documents.
 * Each function uses try/catch and throws ErrorTraits AppError on failure.
 */

import apiClient from '../axios.config.js';
import ResponseTraits from '../../lib/traits/response.traits.js';
import ErrorTraits from '../../lib/traits/error.traits.js';

/**
 * Fetch authenticated landlord profile with verification fields.
 *
 * @endpoint GET /landlords/me
 * @returns {Promise<object>}
 */
export async function getMyProfile() {
  try {
    const response = await apiClient.get('/landlords/me');
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * Update landlord profile fields.
 *
 * @endpoint PATCH /landlords/me
 * @param {{ fullName?: string, phone?: string|null, businessName?: string|null, avatarUrl?: string|null, city?: string|null, cnicNumber?: string|null, notificationPrefs?: object }} payload
 * @returns {Promise<{ data: object, message: string|null }>}
 */
export async function updateMyProfile(payload) {
  try {
    const response = await apiClient.patch('/landlords/me', payload);
    return ResponseTraits.unwrapWithMessage(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * Upload CNIC and optional ownership proof (multipart).
 *
 * @endpoint POST /landlords/me/documents
 * @param {{ cnicNumber: string, cnicFront: File, cnicBack: File, ownershipProof: File }} files
 * @returns {Promise<{ data: object, message: string|null }>}
 */
export async function uploadDocuments(files) {
  try {
    const formData = new FormData();

    formData.append('cnicNumber', files.cnicNumber);
    formData.append('cnicFront', files.cnicFront);
    formData.append('cnicBack', files.cnicBack);
    formData.append('ownershipProof', files.ownershipProof);

    const response = await apiClient.post('/landlords/me/documents', formData, {
      headers: { 'Content-Type': undefined },
    });

    return ResponseTraits.unwrapWithMessage(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * Landlord dashboard overview (stats, charts, recent leads).
 *
 * @endpoint GET /landlords/me/overview
 * @returns {Promise<object>}
 */
export async function getDashboardOverview() {
  try {
    const response = await apiClient.get('/landlords/me/overview');
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * Upload profile avatar (multipart, field: avatar).
 *
 * @endpoint POST /landlords/me/avatar
 * @param {File} file
 * @returns {Promise<{ data: object, message: string|null }>}
 */
export async function uploadAvatar(file) {
  try {
    const formData = new FormData();
    formData.append('avatar', file);
    const response = await apiClient.post('/landlords/me/avatar', formData, {
      headers: { 'Content-Type': undefined },
    });
    return ResponseTraits.unwrapWithMessage(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

const landlordsService = {
  getMyProfile,
  updateMyProfile,
  uploadDocuments,
  getDashboardOverview,
  uploadAvatar,
};

export default landlordsService;
