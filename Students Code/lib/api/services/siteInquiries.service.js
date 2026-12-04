import apiClient from '../axios.config.js';
import ResponseTraits from '../../traits/response.traits.js';
import ErrorTraits from '../../traits/error.traits.js';

/**
 * @param {object} payload
 */
export async function submitSiteInquiry(payload) {
  try {
    const response = await apiClient.post('/site-inquiries', payload);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

const siteInquiriesService = {
  submitSiteInquiry,
};

export default siteInquiriesService;
