import apiClient from '../axios.config.js';
import ResponseTraits from '../../traits/response.traits.js';
import ErrorTraits from '../../traits/error.traits.js';

/**
 * @endpoint GET /push/vapid-public-key
 */
export async function getVapidPublicKey() {
  try {
    const response = await apiClient.get('/push/vapid-public-key');
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @endpoint POST /push/subscribe
 * @param {PushSubscriptionJSON} subscription
 */
export async function subscribe(subscription) {
  try {
    const response = await apiClient.post('/push/subscribe', subscription);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @endpoint POST /push/unsubscribe
 * @param {string} endpoint
 */
export async function unsubscribe(endpoint) {
  try {
    const response = await apiClient.post('/push/unsubscribe', { endpoint });
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

const pushService = {
  getVapidPublicKey,
  subscribe,
  unsubscribe,
};

export default pushService;
