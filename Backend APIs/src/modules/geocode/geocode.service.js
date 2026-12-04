'use strict';

const { AppError } = require('../../core/traits/error.traits');
const logger = require('../../config/logger');

const AUTOCOMPLETE_URL = 'https://maps.googleapis.com/maps/api/place/autocomplete/json';
const DETAILS_URL = 'https://maps.googleapis.com/maps/api/place/details/json';

/**
 * @returns {string}
 */
function getGoogleMapsApiKey() {
  const key = process.env.GOOGLE_MAPS_API_KEY?.trim();
  if (!key) {
    throw new AppError(
      'Google Maps is not configured. Set GOOGLE_MAPS_API_KEY on the server.',
      503,
    );
  }
  return key;
}

/**
 * @param {string} query
 * @returns {string}
 */
function buildAutocompleteInput(query) {
  // Search exactly what the user typed — do not append city/area/previous context.
  return String(query ?? '').trim();
}

/**
 * @param {object} prediction
 * @param {object} details
 */
function mapPlaceResult(prediction, details) {
  const location = details?.geometry?.location;
  const lat = Number(location?.lat);
  const lng = Number(location?.lng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;

  const formatted = details.formatted_address || prediction.description || '';
  const mainText = prediction.structured_formatting?.main_text
    || details.name
    || formatted.split(',')[0]
    || formatted;

  return {
    id: String(prediction.place_id),
    label: formatted || mainText,
    shortLabel: mainText,
    latitude: Math.round(lat * 1e6) / 1e6,
    longitude: Math.round(lng * 1e6) / 1e6,
  };
}

/**
 * @param {string} placeId
 * @param {string} apiKey
 */
async function fetchPlaceDetails(placeId, apiKey) {
  const url = new URL(DETAILS_URL);
  url.searchParams.set('place_id', placeId);
  url.searchParams.set('fields', 'geometry,formatted_address,name');
  url.searchParams.set('language', 'en');
  url.searchParams.set('key', apiKey);

  const res = await fetch(url.toString());
  if (!res.ok) {
    throw new AppError('Could not search addresses. Try again.', 502);
  }

  const data = await res.json();
  if (data.status === 'OK' && data.result) return data.result;

  if (data.status === 'ZERO_RESULTS' || data.status === 'NOT_FOUND') {
    return null;
  }

  logger.warn('Google Place Details failed', {
    placeId,
    status: data.status,
    errorMessage: data.error_message,
  });

  if (data.status === 'OVER_QUERY_LIMIT' || data.status === 'RESOURCE_EXHAUSTED') {
    throw new AppError('Address search is busy. Please wait a moment and try again.', 503);
  }

  throw new AppError('Could not search addresses. Try again.', 502);
}

/**
 * @param {string} input
 * @param {string} apiKey
 * @param {number} limit
 */
async function fetchAutocompletePredictions(input, apiKey, limit) {
  const url = new URL(AUTOCOMPLETE_URL);
  url.searchParams.set('input', input);
  url.searchParams.set('components', 'country:pk');
  url.searchParams.set('language', 'en');
  url.searchParams.set('key', apiKey);

  const res = await fetch(url.toString());
  if (!res.ok) {
    throw new AppError('Could not search addresses. Try again.', 502);
  }

  const data = await res.json();

  if (data.status === 'ZERO_RESULTS') return [];
  if (data.status === 'OK') {
    return (data.predictions ?? []).slice(0, limit);
  }

  logger.warn('Google Place Autocomplete failed', {
    status: data.status,
    errorMessage: data.error_message,
  });

  if (data.status === 'OVER_QUERY_LIMIT' || data.status === 'REQUEST_DENIED') {
    const message = data.status === 'REQUEST_DENIED'
      ? 'Google Maps address search is misconfigured. Check GOOGLE_MAPS_API_KEY and enabled APIs.'
      : 'Address search is busy. Please wait a moment and try again.';
    throw new AppError(message, data.status === 'REQUEST_DENIED' ? 503 : 503);
  }

  throw new AppError('Could not search addresses. Try again.', 502);
}

const GeocodeService = {
  /**
   * Address suggestions via Google Places Autocomplete + Place Details.
   * Uses the typed query only (country biased to Pakistan via components).
   *
   * @param {{ query: string, limit?: number }} params
   */
  async searchAddresses({ query, limit = 6 }) {
    const trimmed = query?.trim();
    if (!trimmed || trimmed.length < 3) return [];

    const apiKey = getGoogleMapsApiKey();
    const input = buildAutocompleteInput(trimmed);
    const predictions = await fetchAutocompletePredictions(input, apiKey, limit);
    if (!predictions.length) return [];

    const settled = await Promise.all(
      predictions.map(async (prediction) => {
        try {
          const details = await fetchPlaceDetails(prediction.place_id, apiKey);
          if (!details) return null;
          return mapPlaceResult(prediction, details);
        } catch (error) {
          logger.warn('Skipping place without details', {
            placeId: prediction.place_id,
            error: error.message,
          });
          return null;
        }
      }),
    );

    return settled.filter(Boolean);
  },
};

module.exports = GeocodeService;
