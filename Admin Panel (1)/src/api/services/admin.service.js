import apiClient from '../axios.config.js';
import ResponseTraits from '../../lib/traits/response.traits.js';
import ErrorTraits from '../../lib/traits/error.traits.js';

/**
 * @endpoint GET /admin/overview
 */
export async function getOverview() {
  try {
    const response = await apiClient.get('/admin/overview');
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

const adminService = {
  getOverview,
};

export default adminService;
