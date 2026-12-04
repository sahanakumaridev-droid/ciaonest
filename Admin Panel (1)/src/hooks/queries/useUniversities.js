import { useQuery } from '@tanstack/react-query';
import universitiesService from '../../api/services/universities.service.js';
import { mapUniversity } from '../../lib/mappers/reference.mapper.js';
import { hasSession } from '../../api/auth.storage.js';
import queryKeys from '../../lib/queryKeys.js';

/**
 * @param {object} [apiFilters]
 */
export function useUniversitiesList(apiFilters = {}) {
  return useQuery({
    queryKey: queryKeys.universities.list(apiFilters),
    queryFn: async () => {
      const { items } = await universitiesService.listUniversities(apiFilters);
      return items.map(mapUniversity);
    },
    enabled: hasSession(),
    staleTime: 5 * 60 * 1000,
  });
}

export default useUniversitiesList;
