import { useQuery } from '@tanstack/react-query';
import areasService from '../../api/services/areas.service.js';
import { mapArea } from '../../lib/mappers/reference.mapper.js';
import { hasSession } from '../../api/auth.storage.js';
import queryKeys from '../../lib/queryKeys.js';

/**
 * @param {object} [apiFilters]
 */
export function useAreasList(apiFilters = {}) {
  return useQuery({
    queryKey: queryKeys.areas.list(apiFilters),
    queryFn: async () => {
      const { items } = await areasService.listAreas(apiFilters);
      return items.map(mapArea);
    },
    enabled: hasSession() && (Boolean(apiFilters.cityId) || apiFilters.isFeatured !== undefined),
    staleTime: 60 * 1000,
  });
}

export default useAreasList;
