import { useQuery } from '@tanstack/react-query';
import propertiesService from '@/lib/api/services/properties.service';
import { mapPropertyListingCard } from '@/lib/mappers/property.mapper';
import queryKeys from '@/lib/queryKeys';

/**
 * @param {{ featured?: boolean, city?: string, limit?: number }} options
 */
export function useHomePropertyTeasers({ featured = false, city, limit = 8 } = {}) {
  return useQuery({
    queryKey: queryKeys.properties.list({
      homeTeaser: featured ? 'featured' : 'latest',
      city: city ?? '',
      limit,
    }),
    queryFn: async () => {
      const params = {
        paginated: 'true',
        page: 1,
        limit,
        sortBy: 'createdAt',
        sortOrder: 'desc',
      };
      if (featured) params.isFeatured = 'true';
      if (city) params.city = city;

      const { items } = await propertiesService.listProperties(params);
      let mapped = items.map(mapPropertyListingCard).filter(Boolean);

      if (featured && mapped.length === 0) {
        const fallback = await propertiesService.listProperties({
          paginated: 'true',
          page: 1,
          limit,
          sortBy: 'averageRating',
          sortOrder: 'desc',
        });
        mapped = fallback.items.map(mapPropertyListingCard).filter(Boolean);
      }

      return mapped;
    },
    staleTime: 60 * 1000,
  });
}
