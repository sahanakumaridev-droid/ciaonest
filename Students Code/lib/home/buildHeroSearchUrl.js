import { filtersToSearchParams } from '@/lib/properties/propertiesUrl';
import { DEFAULT_FILTERS } from '@/lib/properties/filterProperties';
import { normalizeLocationFilters } from '@/lib/properties/locationFilter';

/**
 * Build /properties URL from hero search selections.
 *
 * @param {{
 *   universityId?: string|number,
 *   university?: string,
 *   area?: string,
 *   budget?: [number, number],
 * }} selection
 */
export function buildHeroSearchUrl(selection) {
  const { city, area } = normalizeLocationFilters({ area: selection.area ?? '' });
  const filters = {
    ...DEFAULT_FILTERS,
    budget: [...(selection.budget ?? DEFAULT_FILTERS.budget)],
    universityId: selection.universityId ? String(selection.universityId) : '',
    university: selection.university ?? '',
    city,
    area,
  };
  const params = filtersToSearchParams(filters);
  const qs = params.toString();
  return qs ? `/properties?${qs}` : '/properties';
}
