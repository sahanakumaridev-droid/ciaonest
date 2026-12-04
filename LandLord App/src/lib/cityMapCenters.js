/** Default map centers [lat, lng] for landlord location picker */
export const CITY_MAP_CENTERS = {
  Islamabad: [33.6844, 73.0479],
  Rawalpindi: [33.5651, 73.0169],
  Lahore: [31.5204, 74.3587],
  Karachi: [24.8607, 67.0011],
  Faisalabad: [31.418, 73.0772],
  Multan: [30.1575, 71.5249],
  Peshawar: [34.0151, 71.5249],
  Quetta: [30.1798, 66.975],
};

const DEFAULT_CENTER = CITY_MAP_CENTERS.Islamabad;

/**
 * @param {string|undefined|null} city
 * @returns {[number, number]}
 */
export function getCityMapCenter(city) {
  if (!city) return DEFAULT_CENTER;
  return CITY_MAP_CENTERS[city] ?? DEFAULT_CENTER;
}

export default CITY_MAP_CENTERS;
