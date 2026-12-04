/** Fallback when reference cities API is empty or loading. */
export const FALLBACK_CITY_NAMES = [
  'Islamabad',
  'Rawalpindi',
  'Lahore',
  'Karachi',
  'Peshawar',
  'Quetta',
  'Multan',
  'Faisalabad',
];

/**
 * @param {string[]} names
 * @returns {Array<{ label: string, value: string }>}
 */
export function cityNamesToFilterOptions(names) {
  return names.map((name) => ({ label: name, value: name }));
}

/**
 * @param {Array<{ label: string, value: string }>} cityOptions
 * @returns {{ key: string, label: string, type: string, options: object[] }}
 */
export function buildCityFilterField(cityOptions) {
  return {
    key: 'city',
    label: 'City',
    type: 'select',
    options: cityOptions,
  };
}
