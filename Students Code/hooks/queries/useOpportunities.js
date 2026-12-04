import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import opportunitiesService from '@/lib/api/services/opportunities.service';
import { mapOpportunityCard } from '@/lib/mappers/opportunity.mapper';
import queryKeys from '@/lib/queryKeys';
import { usePaginatedList } from '@/hooks/usePaginatedList';

const PAGE_SIZE = 12;

/**
 * @param {object} [filters]
 */
export function useOpportunitiesList(filters = {}) {
  const [localSearch, setLocalSearch] = useState('');
  const apiFilters = { ...filters };

  const query = usePaginatedList({
    queryKey: queryKeys.opportunities.list({ ...apiFilters, search: localSearch }),
    enabled: true,
    requireAuth: false,
    initialLimit: PAGE_SIZE,
    fetchPage: async ({ page, limit }) => {
      const { items, meta } = await opportunitiesService.listOpportunities({
        paginated: 'true',
        page,
        limit,
        sortOrder: 'desc',
        search: localSearch.trim() || undefined,
        ...apiFilters,
      });
      return {
        items: items.map(mapOpportunityCard).filter(Boolean),
        meta: meta ?? {},
      };
    },
  });

  return {
    ...query,
    opportunities: query.items,
    search: localSearch,
    setSearch: setLocalSearch,
  };
}

export function useOpportunityDetail(id, { enabled = true } = {}) {
  return useQuery({
    queryKey: queryKeys.opportunities.detail(id),
    queryFn: async () => {
      const row = await opportunitiesService.getOpportunity(id);
      return row;
    },
    enabled: enabled && Boolean(id),
  });
}

export function useSavedOpportunities({ enabled = true } = {}) {
  return useQuery({
    queryKey: queryKeys.opportunities.saved,
    queryFn: async () => {
      const { items } = await opportunitiesService.listSavedOpportunities({
        paginated: 'false',
      });
      return items.map(mapOpportunityCard).filter(Boolean);
    },
    enabled,
  });
}

export function useOpportunitiesPreview({ limit = 3 } = {}) {
  const query = useOpportunitiesList({ pinned: 'true' });
  const pinned = query.opportunities.slice(0, limit);

  const fallbackQuery = useOpportunitiesList({});
  const items = useMemo(() => {
    if (pinned.length >= limit) return pinned;
    const rest = fallbackQuery.opportunities.filter(
      (o) => !pinned.some((p) => p.id === o.id),
    );
    return [...pinned, ...rest].slice(0, limit);
  }, [pinned, fallbackQuery.opportunities, limit]);

  return {
    items,
    isLoading: query.isLoading || fallbackQuery.isLoading,
  };
}

export default useOpportunitiesList;
