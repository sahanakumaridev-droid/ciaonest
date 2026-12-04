/**
 * Address search via backend geocode proxy (Google Places Autocomplete).
 */

import apiClient from '../api/axios.config.js';

/**
 * Search addresses as the user types.
 * @param {{ query: string, limit?: number, signal?: AbortSignal }} params
 * @returns {Promise<Array<{ id: string, label: string, shortLabel: string, latitude: number, longitude: number }>>}
 */
export async function searchAddresses({ query, limit = 6, signal }) {
  const trimmed = query?.trim();
  if (!trimmed || trimmed.length < 3) return [];

  const { data } = await apiClient.get('/geocode/addresses', {
    params: {
      q: trimmed,
      limit,
    },
    signal,
  });

  if (!data?.success || !Array.isArray(data.data)) return [];
  return data.data;
}

/**
 * Forward-geocode an address.
 * @param {{ address: string }} params
 * @returns {Promise<{ latitude: number, longitude: number, label: string }|null>}
 */
export async function geocodeAddress({ address }) {
  const hits = await searchAddresses({ query: address, limit: 1 });
  const hit = hits[0];
  if (!hit) return null;

  return {
    latitude: hit.latitude,
    longitude: hit.longitude,
    label: hit.label,
  };
}

export default geocodeAddress;
