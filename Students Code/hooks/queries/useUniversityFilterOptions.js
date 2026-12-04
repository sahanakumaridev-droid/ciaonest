import { useQuery } from '@tanstack/react-query';
import universitiesService from '@/lib/api/services/universities.service';
import queryKeys from '@/lib/queryKeys';

/**
 * Active universities for properties filter dropdown.
 */
export function useUniversityFilterOptions() {
  return useQuery({
    queryKey: queryKeys.universities.list({ filter: true }),
    queryFn: async () => {
      const { items } = await universitiesService.listUniversities({
        paginated: 'false',
        isActive: 'true',
        sortBy: 'sortOrder',
        sortOrder: 'asc',
      });
      return items.map((u) => ({
        id: u.id,
        label: u.shortName ? `${u.shortName} — ${u.name}` : u.name,
        shortLabel: u.shortName || u.name,
        searchText: `${u.name} ${u.shortName ?? ''} ${u.city ?? ''}`.toLowerCase(),
      }));
    },
    staleTime: 10 * 60 * 1000,
  });
}
