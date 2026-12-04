import apiClient from '../axios.config.js';
import ResponseTraits from '../../traits/response.traits.js';
import ErrorTraits from '../../traits/error.traits.js';

export async function getMyReferralStats() {
  try {
    const response = await apiClient.get('/referrals/me');
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {{ referredEmail: string }} payload
 */
export async function inviteReferral(payload) {
  try {
    const response = await apiClient.post('/referrals/invite', payload);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

const referralsService = {
  getMyReferralStats,
  inviteReferral,
};

export default referralsService;
