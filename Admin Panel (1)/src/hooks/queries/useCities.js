import { useQuery } from '@tanstack/react-query';
import citiesService from '../../api/services/cities.service.js';
import { mapCity } from '../../lib/mappers/reference.mapper.js';
import { hasSession } from '../../api/auth.storage.js';
import queryKeys from '../../lib/queryKeys.js';

/**
 * @param {object} [apiFilters]
 */
export function useCitiesList(apiFilters = {}) {
  return useQuery({
    queryKey: queryKeys.cities.list(apiFilters),
    queryFn: async () => {
      const { items } = await citiesService.listCities(apiFilters);
      return items.map(mapCity);
    },
    enabled: hasSession(),
    staleTime: 60 * 1000,
  });
}

export default useCitiesList;
