import { setOptions, importLibrary } from '@googlemaps/js-api-loader';

/** @type {Promise<object>|null} */
let libsPromise = null;
/** @type {string|null} */
let loadedKey = null;

/**
 * @returns {string}
 */
export function getGoogleMapsApiKey() {
  return (import.meta.env.VITE_GOOGLE_MAPS_API_KEY ?? '').trim();
}

/**
 * @returns {string}
 */
export function getGoogleMapsMapId() {
  return (import.meta.env.VITE_GOOGLE_MAPS_MAP_ID ?? '').trim() || 'DEMO_MAP_ID';
}

/**
 * Turn Google / loader failures into a short UI message.
 * @param {unknown} err
 */
export function formatGoogleMapsError(err) {
  const raw = err instanceof Error ? err.message : String(err ?? '');
  const lower = raw.toLowerCase();

  if (!raw || lower.includes('missing')) {
    return 'Google Maps API key is missing. Set VITE_GOOGLE_MAPS_API_KEY and restart the app.';
  }
  if (/referernotallowed|referer not allowed|referrer/i.test(raw)) {
    return 'This domain is blocked by your API key referrer rules. Allow https://landlord.ciaonest.com/* and http://localhost:5174/* in Google Cloud.';
  }
  if (/apinotactivated|not activated|api target blocked/i.test(raw)) {
    return 'Enable Maps JavaScript API on this Google Cloud project.';
  }
  if (/billingnotenabled|billing/i.test(raw)) {
    return 'Billing is not enabled on this Google Cloud project.';
  }
  if (/invalidkeymaperror|invalid.?key/i.test(raw)) {
    return 'Google Maps API key is invalid. Check VITE_GOOGLE_MAPS_API_KEY.';
  }
  if (/mapid|map id|invalidmapid/i.test(raw)) {
    return 'Map ID is invalid for JavaScript maps. Use a JS Map ID or remove VITE_GOOGLE_MAPS_MAP_ID to use DEMO_MAP_ID.';
  }

  return raw.length > 160 ? `${raw.slice(0, 157)}…` : raw;
}

/**
 * @param {object|undefined} map
 */
export function triggerMapResize(map) {
  if (!map) return;
  if (typeof window !== 'undefined' && window.google?.maps?.event) {
    window.google.maps.event.trigger(map, 'resize');
  }
}

/**
 * Load Google Maps JS (maps + marker + core) once per app.
 * @param {string} [apiKey]
 */
export async function loadGoogleMaps(apiKey) {
  const key = (apiKey ?? getGoogleMapsApiKey()).trim();
  if (!key) {
    throw new Error('Google Maps API key is missing');
  }

  if (libsPromise && loadedKey === key) {
    return libsPromise;
  }

  loadedKey = key;
  const mapId = getGoogleMapsMapId();

  try {
    setOptions({
      key,
      v: 'weekly',
      ...(mapId && mapId !== 'DEMO_MAP_ID' ? { mapIds: [mapId] } : {}),
    });

    libsPromise = Promise.all([
      importLibrary('maps'),
      importLibrary('marker'),
      importLibrary('core'),
    ]).then(([mapsLib, marker, core]) => ({
      Map: mapsLib.Map,
      ControlPosition: core.ControlPosition,
      LatLngBounds: mapsLib.LatLngBounds ?? core.LatLngBounds,
      AdvancedMarkerElement: marker.AdvancedMarkerElement,
      event: mapsLib.event ?? core.event,
    }));

    return await libsPromise;
  } catch (err) {
    libsPromise = null;
    loadedKey = null;
    throw err;
  }
}

/**
 * @param {unknown} value
 * @returns {number|null}
 */
export function toCoord(value) {
  if (value === '' || value == null) return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

/**
 * @param {number} value
 * @returns {number}
 */
export function roundCoord(value) {
  return Math.round(value * 1e6) / 1e6;
}
