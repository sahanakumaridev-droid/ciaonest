import apiClient from '../axios.config.js';
import ResponseTraits from '../../lib/traits/response.traits.js';
import ErrorTraits from '../../lib/traits/error.traits.js';
import unwrapList from '../lib/unwrapList.js';

/**
 * @param {object} [params]
 */
export async function listSiteInquiries(params = {}) {
  try {
    const response = await apiClient.get('/site-inquiries', { params });
    return unwrapList(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {number|string} id
 */
export async function getSiteInquiry(id) {
  try {
    const response = await apiClient.get(`/site-inquiries/${id}`);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {number|string} id
 * @param {'NEW'|'READ'|'ARCHIVED'} status
 */
export async function updateSiteInquiryStatus(id, status) {
  try {
    const response = await apiClient.patch(`/site-inquiries/${id}`, { status });
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

const siteInquiriesService = {
  listSiteInquiries,
  getSiteInquiry,
  updateSiteInquiryStatus,
};

export default siteInquiriesService;
