import apiClient from '../axios.config.js';
import ResponseTraits from '../../traits/response.traits.js';
import ErrorTraits from '../../traits/error.traits.js';

/**
 * @param {{
 *   propertyId: number|string,
 *   channel: 'MESSAGE'|'WHATSAPP'|'PHONE'|'SAVE'|'VIEW',
 *   guestName?: string,
 *   guestPhone?: string,
 * }} payload
 */
export async function trackLead(payload) {
  try {
    const response = await apiClient.post('/leads', payload);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

const leadsService = {
  trackLead,
};

export default leadsService;
