import { useMemo, useState } from 'react';
import jobsService from '@/lib/api/services/jobs.service';
import { hasSession } from '@/lib/api/auth.storage';
import queryKeys from '@/lib/queryKeys';
import { usePaginatedList } from '@/hooks/usePaginatedList';

const JOBS_PAGE_SIZE = 10;

/**
 * @param {object} [filters]
 * @param {string} [search]
 */
export function useJobsList(filters = { status: 'ACTIVE' }, search = '') {
  const [localSearch, setLocalSearch] = useState(search);
  const apiFilters = { status: 'ACTIVE', ...filters };

  const query = usePaginatedList({
    queryKey: queryKeys.jobs.list({ ...apiFilters, search: localSearch }),
    enabled: true,
    requireAuth: false,
    initialLimit: JOBS_PAGE_SIZE,
    fetchPage: async ({ page, limit }) => {
      const { items, meta } = await jobsService.listJobs({
        paginated: 'true',
        page,
        limit,
        sortOrder: 'desc',
        ...apiFilters,
      });
      return { items, meta: meta ?? {} };
    },
  });

  const filteredItems = useMemo(() => {
    const term = localSearch.trim().toLowerCase();
    if (!term) return query.items;
    return query.items.filter((job) => {
      const hay = `${job.title ?? ''} ${job.company ?? ''} ${job.city ?? ''}`.toLowerCase();
      return hay.includes(term);
    });
  }, [query.items, localSearch]);

  return {
    ...query,
    jobs: filteredItems,
    search: localSearch,
    setSearch: setLocalSearch,
  };
}

export function useMyJobApplications({ enabled = true } = {}) {
  const query = usePaginatedList({
    queryKey: queryKeys.jobs.applications,
    enabled: enabled && hasSession(),
    initialLimit: 20,
    fetchPage: async ({ page, limit }) => {
      const { items, meta } = await jobsService.listMyApplications({
        paginated: 'true',
        page,
        limit,
        sortOrder: 'desc',
      });
      return { items, meta: meta ?? {} };
    },
  });

  return {
    applications: query.items,
    pagination: query.pagination,
    isLoading: query.isLoading,
    isError: query.isError,
  };
}

export default useJobsList;
