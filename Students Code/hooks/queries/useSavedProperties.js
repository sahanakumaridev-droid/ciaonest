import { useQuery } from '@tanstack/react-query';
import propertiesService from '@/lib/api/services/properties.service';
import { mapPropertyListingCard } from '@/lib/mappers/property.mapper';
import queryKeys from '@/lib/queryKeys';

/**
 * Student wishlist from GET /properties/saved.
 *
 * @param {{ enabled?: boolean }} [options]
 */
export function useSavedProperties({ enabled = true } = {}) {
  return useQuery({
    queryKey: queryKeys.properties.saved,
    queryFn: async () => {
      const { items } = await propertiesService.listSaved({ paginated: 'false' });
      return items.map(mapPropertyListingCard).filter(Boolean);
    },
    enabled,
    staleTime: 60 * 1000,
  });
}

export default useSavedProperties;
