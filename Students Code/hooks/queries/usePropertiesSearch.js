import { useMemo } from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
import propertiesService from '@/lib/api/services/properties.service';
import { mapPropertyListingCard } from '@/lib/mappers/property.mapper';
import {
  buildPropertiesSearchParams,
  applyClientPropertyFilters,
} from '@/lib/properties/buildPropertiesSearchParams';
import queryKeys from '@/lib/queryKeys';

const PAGE_SIZE = 20;

/**
 * @param {object} filters — browse filter state
 */
export function usePropertiesSearch(filters) {
  const apiBase = useMemo(
    () => buildPropertiesSearchParams(filters, { limit: PAGE_SIZE }),
    [filters],
  );

  const query = useInfiniteQuery({
    queryKey: queryKeys.properties.list({ ...apiBase, browse: true }),
    queryFn: async ({ pageParam = 1 }) => {
      const params = buildPropertiesSearchParams(filters, {
        page: pageParam,
        limit: PAGE_SIZE,
      });
      const { items, meta } = await propertiesService.listProperties(params);
      let mapped = items.map(mapPropertyListingCard).filter(Boolean);
      mapped = applyClientPropertyFilters(mapped, filters);
      return { items: mapped, meta: meta ?? {} };
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      const page = lastPage.meta?.page ?? 1;
      const totalPages = lastPage.meta?.totalPages ?? 1;
      return page < totalPages ? page + 1 : undefined;
    },
    staleTime: 30 * 1000,
  });

  const listings = useMemo(
    () => query.data?.pages.flatMap((p) => p.items) ?? [],
    [query.data],
  );

  const total = query.data?.pages?.[0]?.meta?.total ?? listings.length;

  return {
    listings,
    total,
    ...query,
  };
}

export default usePropertiesSearch;
