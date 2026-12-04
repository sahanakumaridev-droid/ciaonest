import { DEFAULT_FILTERS } from './filterProperties';
import {
  DEFAULT_BUDGET,
  BUDGET_MIN,
  BUDGET_MAX,
  parseBudgetParam,
  isBudgetFiltered,
} from './searchConstants';
import { normalizeLocationFilters } from './locationFilter';

/**
 * @param {URLSearchParams} searchParams
 */
export function parseFiltersFromSearchParams(searchParams) {
  const minParam = parseBudgetParam(searchParams.get('min'));
  const maxParam = parseBudgetParam(searchParams.get('max'));
  const hasBudgetParams = minParam !== null || maxParam !== null;
  const facilities = searchParams.get('facilities');

  const parsed = {
    ...DEFAULT_FILTERS,
    keyword: searchParams.get('q') ?? '',
    university: searchParams.get('university') ?? '',
    universityId: searchParams.get('universityId') ?? '',
    area: searchParams.get('area') ?? '',
    city: searchParams.get('city') ?? '',
    budget: hasBudgetParams
      ? [
          Math.max(BUDGET_MIN, Math.min(minParam ?? BUDGET_MIN, BUDGET_MAX)),
          Math.max(BUDGET_MIN, Math.min(maxParam ?? BUDGET_MAX, BUDGET_MAX)),
        ]
      : [...DEFAULT_BUDGET],
    roomType: searchParams.get('roomType') ?? 'all',
    gender: searchParams.get('gender') ?? 'all',
    verifiedOnly: searchParams.get('verified') === '1',
    facilities: facilities ? facilities.split(',').filter(Boolean) : [],
    sort: searchParams.get('sort') ?? 'recommended',
  };

  const { city, area } = normalizeLocationFilters(parsed);
  return { ...parsed, city, area };
}

/**
 * @param {object} filters
 * @returns {URLSearchParams}
 */
export function filtersToSearchParams(filters) {
  const params = new URLSearchParams();

  if (filters.keyword?.trim()) params.set('q', filters.keyword.trim());
  if (filters.universityId) params.set('universityId', String(filters.universityId));
  else if (filters.university?.trim()) params.set('university', filters.university.trim());
  const { city, area } = normalizeLocationFilters(filters);
  if (city) params.set('city', city);
  if (area) params.set('area', area);
  if (filters.budget && isBudgetFiltered(filters.budget)) {
    params.set('min', String(filters.budget[0]));
    params.set('max', String(filters.budget[1]));
  }
  if (filters.roomType && filters.roomType !== 'all') params.set('roomType', filters.roomType);
  if (filters.gender && filters.gender !== 'all') params.set('gender', filters.gender);
  if (filters.verifiedOnly) params.set('verified', '1');
  if (filters.facilities?.length) params.set('facilities', filters.facilities.join(','));
  if (filters.sort && filters.sort !== 'recommended') params.set('sort', filters.sort);

  return params;
}
