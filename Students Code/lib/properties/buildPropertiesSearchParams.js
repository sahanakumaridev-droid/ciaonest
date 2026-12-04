import { isBudgetFiltered } from './searchConstants';
import { normalizeLocationFilters } from './locationFilter';

const ROOM_TYPE_TO_API = {
  shared: 'SHARED_ROOM',
  private: 'PRIVATE_ROOM',
  apartment: 'APARTMENT',
  hostel: 'HOSTEL',
};

const GENDER_TO_API = {
  boys: 'MALE',
  girls: 'FEMALE',
  coed: 'MIXED',
};

const SORT_TO_API = {
  'price-asc': { sortBy: 'monthlyRent', sortOrder: 'asc' },
  'price-desc': { sortBy: 'monthlyRent', sortOrder: 'desc' },
  rating: { sortBy: 'averageRating', sortOrder: 'desc' },
  newest: { sortBy: 'createdAt', sortOrder: 'desc' },
  recommended: { sortBy: 'createdAt', sortOrder: 'desc' },
};

/**
 * Map UI filter state to GET /properties query (server-side).
 *
 * @param {object} filters
 * @param {{ page?: number, limit?: number }} [pagination]
 */
export function buildPropertiesSearchParams(filters, pagination = {}) {
  const params = {
    paginated: 'true',
    page: pagination.page ?? 1,
    limit: pagination.limit ?? 20,
  };

  const q = filters.keyword?.trim();
  if (q) params.search = q;

  const { city, area } = normalizeLocationFilters(filters);
  if (city) params.city = city;
  if (area) params.area = area;

  if (filters.universityId) {
    const id = parseInt(String(filters.universityId), 10);
    if (Number.isFinite(id) && id > 0) params.universityId = id;
  }

  if (filters.roomType && filters.roomType !== 'all') {
    const apiType = ROOM_TYPE_TO_API[filters.roomType];
    if (apiType) params.propertyType = apiType;
  }

  if (filters.gender && filters.gender !== 'all') {
    const apiGender = GENDER_TO_API[filters.gender];
    if (apiGender) params.genderType = apiGender;
  }

  if (filters.budget && isBudgetFiltered(filters.budget)) {
    params.minRent = filters.budget[0];
    params.maxRent = filters.budget[1];
  }

  const sort = SORT_TO_API[filters.sort] ?? SORT_TO_API.recommended;
  params.sortBy = sort.sortBy;
  params.sortOrder = sort.sortOrder;

  return params;
}

const FACILITY_UI_TO_API = {
  WiFi: 'WIFI',
  Laundry: 'LAUNDRY',
  'Mess / Meal Service': 'MESS',
  Mess: 'MESS',
  AC: 'AC',
  Parking: 'PARKING',
  Security: 'SECURITY',
  'Security Guard': 'Security Guard',
  'Generator Backup': 'GENERATOR',
  Generator: 'GENERATOR',
  'Study Room': 'STUDY_AREA',
  Study: 'STUDY_AREA',
  'Study Area': 'STUDY_AREA',
};

/**
 * Client-only filters (amenities, verified) after API mapping.
 *
 * @param {object[]} listings
 * @param {object} filters
 */
export function applyClientPropertyFilters(listings, filters) {
  let result = [...listings];

  if (filters.verifiedOnly) {
    result = result.filter((p) => p.verified);
  }

  if (filters.facilities?.length) {
    const required = filters.facilities
      .map((f) => FACILITY_UI_TO_API[f] ?? f)
      .filter(Boolean);
    if (required.length) {
      result = result.filter((p) => {
        const raw = p._raw?.amenities ?? [];
        const keys = raw.map((a) => (typeof a === 'string' ? a : a.amenity ?? a));
        return required.every((key) => keys.includes(key));
      });
    }
  }

  if (filters.sort === 'recommended') {
    result.sort((a, b) => {
      if (a.featured !== b.featured) return a.featured ? -1 : 1;
      if (a.verified !== b.verified) return a.verified ? -1 : 1;
      return (b.rating ?? 0) - (a.rating ?? 0);
    });
  }

  return result;
}
