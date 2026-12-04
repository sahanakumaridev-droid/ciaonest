import apiClient from '../axios.config.js';
import ResponseTraits from '../../lib/traits/response.traits.js';
import ErrorTraits from '../../lib/traits/error.traits.js';
import unwrapList from '../lib/unwrapList.js';

/**
 * @param {object} [params]
 */
export async function listStudents(params = {}) {
  try {
    const { paginated = 'false', ...rest } = params;
    const response = await apiClient.get('/students', {
      params: { paginated, ...rest },
    });
    return unwrapList(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {number|string} userId
 */
export async function getStudent(userId) {
  try {
    const response = await apiClient.get(`/students/${userId}`);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {number|string} userId
 * @param {'ACTIVE'|'PENDING'|'SUSPENDED'} status
 */
export async function updateStudentStatus(userId, status) {
  try {
    const response = await apiClient.patch(`/students/${userId}/status`, { status });
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

const studentsService = {
  listStudents,
  getStudent,
  updateStudentStatus,
};

export default studentsService;
