import apiClient from '../axios.config.js';
import ResponseTraits from '../../traits/response.traits.js';
import ErrorTraits from '../../traits/error.traits.js';

export async function getMyProfile() {
  try {
    const response = await apiClient.get('/students/me');
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {object} payload
 */
export async function updateMyProfile(payload) {
  try {
    const response = await apiClient.patch('/students/me', payload);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

const studentsService = {
  getMyProfile,
  updateMyProfile,
};

export default studentsService;
