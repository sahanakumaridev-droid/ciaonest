import { useQuery } from '@tanstack/react-query';
import propertiesService from '@/lib/api/services/properties.service';
import { mapPropertyListingCard } from '@/lib/mappers/property.mapper';
import { useStudentProfile } from '@/hooks/queries/useStudentProfile';
import queryKeys from '@/lib/queryKeys';

/**
 * Personalized property picks from GET /properties (profile-aware).
 *
 * @param {{ savedIds?: number[], limit?: number, enabled?: boolean }} [options]
 */
export function useRecommendedProperties(options = {}) {
  const limit = options.limit ?? 3;
  const savedIds = options.savedIds ?? [];
  const { data: profile } = useStudentProfile({ enabled: options.enabled ?? true });

  const universityId = profile?.universityId ?? null;
  const budget = profile?.budget ?? [10000, 60000];

  return useQuery({
    queryKey: queryKeys.properties.list({
      recommended: true,
      universityId,
      minRent: budget[0],
      maxRent: budget[1],
      limit,
    }),
    queryFn: async () => {
      const params = {
        paginated: 'true',
        page: 1,
        limit: Math.max(limit * 3, 12),
        sortOrder: 'desc',
      };
      if (universityId) params.universityId = universityId;
      if (budget[0]) params.minRent = budget[0];
      if (budget[1]) params.maxRent = budget[1];

      const { items } = await propertiesService.listProperties(params);
      const exclude = new Set(savedIds);
      return items
        .map(mapPropertyListingCard)
        .filter((p) => p && !exclude.has(p.id))
        .slice(0, limit);
    },
    enabled: options.enabled ?? true,
    staleTime: 60 * 1000,
  });
}

export default useRecommendedProperties;
