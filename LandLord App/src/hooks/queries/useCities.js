import { useQuery } from '@tanstack/react-query';
import citiesService from '../../api/services/cities.service.js';
import queryKeys from '../../lib/queryKeys.js';

/**
 * Active cities for dropdowns (registration, listings, etc.).
 */
export function useCities(options = {}) {
  return useQuery({
    queryKey: queryKeys.cities.list({ isActive: true }),
    queryFn: async () => {
      const { items } = await citiesService.listCities({ isActive: 'true' });
      return [...items].sort((a, b) => {
        const order = (a.sortOrder ?? 0) - (b.sortOrder ?? 0);
        if (order !== 0) return order;
        return (a.name ?? '').localeCompare(b.name ?? '');
      });
    },
    staleTime: 5 * 60 * 1000,
    ...options,
  });
}

export default useCities;
