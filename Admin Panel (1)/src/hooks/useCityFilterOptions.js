import { useMemo } from 'react';
import { useCitiesList } from './queries/useCities';
import {
  FALLBACK_CITY_NAMES,
  cityNamesToFilterOptions,
} from '../lib/reference/cityOptions';

/**
 * Active city names from reference API for filters and form selects.
 * @param {{ includeRemote?: boolean, activeOnly?: boolean }} [options]
 */
export function useCityFilterOptions(options = {}) {
  const { includeRemote = false, activeOnly = true } = options;
  const { data: cities = [], isLoading } = useCitiesList();

  const cityNames = useMemo(() => {
    let names =
      cities.length > 0
        ? cities
            .filter((c) => (activeOnly ? c.isActive : true))
            .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0) || a.name.localeCompare(b.name))
            .map((c) => c.name)
        : [...FALLBACK_CITY_NAMES];

    if (includeRemote && !names.includes('Remote')) {
      names = [...names, 'Remote'];
    }
    return names;
  }, [cities, includeRemote, activeOnly]);

  const cityOptions = useMemo(() => cityNamesToFilterOptions(cityNames), [cityNames]);

  return {
    cityNames,
    cityOptions,
    isLoading,
    fromApi: cities.length > 0,
  };
}

export default useCityFilterOptions;
