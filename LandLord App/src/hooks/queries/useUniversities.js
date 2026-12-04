import { useQuery } from '@tanstack/react-query';
import universitiesService from '../../api/services/universities.service.js';
import queryKeys from '../../lib/queryKeys.js';

/**
 * Active universities for a city.
 *
 * @param {number|null} cityId
 * @param {{ enabled?: boolean }} [options]
 */
export function useUniversities(cityId, options = {}) {
  const id = cityId != null && cityId !== '' ? Number(cityId) : null;

  return useQuery({
    queryKey: queryKeys.universities.list({ cityId: id, isActive: true }),
    queryFn: async () => {
      const { items } = await universitiesService.listUniversities({
        cityId: id,
        isActive: 'true',
      });
      return [...items].sort((a, b) => {
        const order = (a.sortOrder ?? 0) - (b.sortOrder ?? 0);
        if (order !== 0) return order;
        return (a.name ?? '').localeCompare(b.name ?? '');
      });
    },
    enabled: (options.enabled ?? true) && Number.isFinite(id) && id > 0,
    staleTime: 5 * 60 * 1000,
    ...options,
  });
}

export default useUniversities;
