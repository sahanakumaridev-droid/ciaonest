'use strict';

const BUDGET_MIN = 3000;
const BUDGET_MAX = 60000;

const ROOM_TYPES = new Set(['shared', 'private', 'apartment', 'hostel']);
const GENDERS = new Set(['boys', 'girls', 'coed']);

const FACILITY_ALIASES = {
  wifi: 'WiFi',
  'wi-fi': 'WiFi',
  mess: 'Mess',
  food: 'Mess',
  ac: 'AC',
  'air conditioning': 'AC',
  parking: 'Parking',
  security: 'Security',
  laundry: 'Laundry',
  generator: 'Generator',
  'backup generator': 'Generator',
};

const ALLOWED_FACILITIES = new Set([
  'WiFi', 'Mess', 'AC', 'Parking', 'Security', 'Laundry', 'Generator',
]);

/**
 * @param {string|null|undefined} value
 */
function normalizeText(value) {
  return typeof value === 'string' ? value.trim() : '';
}

/**
 * @param {string} value
 */
function normalizeKey(value) {
  return value.toLowerCase().replace(/\s+/g, ' ').trim();
}

/**
 * @param {Array<{ id: number, name: string, shortName?: string|null }>} universities
 * @param {number|null|undefined} id
 * @param {string|null|undefined} name
 */
function matchUniversity(universities, id, name) {
  if (id) {
    const byId = universities.find((u) => u.id === id);
    if (byId) return byId;
  }

  const query = normalizeKey(name ?? '');
  if (!query) return null;

  return (
    universities.find((u) => {
      const full = normalizeKey(u.name);
      const short = u.shortName ? normalizeKey(u.shortName) : '';
      return (
        full === query
        || short === query
        || full.includes(query)
        || query.includes(full)
        || (short && (short.includes(query) || query.includes(short)))
      );
    }) ?? null
  );
}

/**
 * @param {Array<{ name: string }>} cities
 * @param {string|null|undefined} name
 */
function matchCity(cities, name) {
  const query = normalizeKey(name ?? '');
  if (!query) return null;

  return (
    cities.find((c) => {
      const cityName = normalizeKey(c.name);
      return cityName === query || cityName.includes(query) || query.includes(cityName);
    }) ?? null
  );
}

/**
 * @param {Array<{ name: string, city: { name: string } }>} areas
 * @param {string|null|undefined} name
 * @param {string|null|undefined} cityName
 */
function matchArea(areas, name, cityName) {
  const query = normalizeKey(name ?? '');
  if (!query) return null;

  const cityKey = normalizeKey(cityName ?? '');
  const pool = cityKey
    ? areas.filter((a) => normalizeKey(a.city.name) === cityKey)
    : areas;

  return (
    pool.find((a) => {
      const areaName = normalizeKey(a.name);
      return areaName === query || areaName.includes(query) || query.includes(areaName);
    }) ?? null
  );
}

/**
 * @param {unknown} value
 */
function clampRent(value) {
  if (value === null || value === undefined || value === '') return null;
  const n = Number(value);
  if (!Number.isFinite(n)) return null;
  return Math.max(BUDGET_MIN, Math.min(Math.round(n), BUDGET_MAX));
}

/**
 * @param {unknown} list
 */
function normalizeFacilities(list) {
  if (!Array.isArray(list)) return [];

  const out = new Set();
  for (const item of list) {
    const raw = normalizeText(String(item));
    if (!raw) continue;
    const key = normalizeKey(raw);
    const mapped = FACILITY_ALIASES[key] ?? raw;
    if (ALLOWED_FACILITIES.has(mapped)) out.add(mapped);
  }
  return [...out];
}

/**
 * @param {string} keyword
 */
function isGenericAiKeyword(keyword) {
  const value = keyword.trim().toLowerCase();
  if (!value) return true;

  return (
    /^(near|close to|around)\s+(the\s+)?(campus|university|uni|college|hostel|dorm)(\s+area)?$/i.test(value)
    || value === 'near campus'
    || value === 'near university'
    || value === 'near uni'
    || value === 'on campus'
    || value === 'close to campus'
  );
}

/**
 * Normalize raw Gemini output against DB context.
 *
 * @param {object} raw
 * @param {{ cities: object[], areas: object[], universities: object[] }} context
 */
function normalizeParsedFilters(raw, context) {
  const cityMatch = matchCity(context.cities, raw.city);
  const areaMatch = matchArea(context.areas, raw.area, cityMatch?.name ?? raw.city);
  const universityMatch = matchUniversity(
    context.universities,
    raw.universityId,
    raw.universityName,
  );

  let minRent = clampRent(raw.minRent);
  let maxRent = clampRent(raw.maxRent);
  if (minRent !== null && maxRent !== null && minRent > maxRent) {
    [minRent, maxRent] = [maxRent, minRent];
  }

  const roomType = ROOM_TYPES.has(raw.roomType) ? raw.roomType : null;
  const gender = GENDERS.has(raw.gender) ? raw.gender : null;

  const structured = Boolean(
    universityMatch?.id
    || universityMatch?.name
    || cityMatch?.name
    || areaMatch?.name
    || roomType
    || gender
    || minRent !== null
    || maxRent !== null
    || normalizeFacilities(raw.facilities).length > 0,
  );

  let keyword = normalizeText(raw.keyword) || null;
  if (keyword && structured && isGenericAiKeyword(keyword)) {
    keyword = null;
  }

  return {
    keyword,
    city: cityMatch?.name ?? (normalizeText(raw.city) || null),
    area: areaMatch?.name ?? (normalizeText(raw.area) || null),
    universityId: universityMatch?.id ?? null,
    university: universityMatch?.name ?? (normalizeText(raw.universityName) || null),
    minRent,
    maxRent,
    roomType,
    gender,
    facilities: normalizeFacilities(raw.facilities),
    verifiedOnly: Boolean(raw.verifiedOnly),
    fallback: false,
  };
}

/**
 * @param {string} prompt
 */
function buildFallbackFilters(prompt) {
  return {
    keyword: prompt.trim(),
    city: null,
    area: null,
    universityId: null,
    university: null,
    minRent: null,
    maxRent: null,
    roomType: null,
    gender: null,
    facilities: [],
    verifiedOnly: false,
    fallback: true,
  };
}

module.exports = {
  BUDGET_MIN,
  BUDGET_MAX,
  normalizeParsedFilters,
  buildFallbackFilters,
  matchUniversity,
  matchCity,
  matchArea,
  normalizeFacilities,
};
