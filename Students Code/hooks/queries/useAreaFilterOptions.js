import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import areasService from '@/lib/api/services/areas.service';
import queryKeys from '@/lib/queryKeys';

/**
 * @param {{ id: number, name: string, city?: { name?: string } }} area
 */
export function mapAreaOption(area) {
  const city = area.city?.name ?? '';
  const label = city ? `${area.name}, ${city}` : area.name;
  return {
    id: area.id,
    name: area.name,
    city,
    label,
    searchText: `${area.name} ${city}`.toLowerCase(),
  };
}

/**
 * Active areas for property search location dropdowns.
 *
 * @param {{ city?: string }} [options] — when set, limits suggestions to that city name
 */
export function useAreaFilterOptions({ city } = {}) {
  const query = useQuery({
    queryKey: queryKeys.areas.list({ filter: true }),
    queryFn: async () => {
      const { items } = await areasService.listAreas({
        paginated: 'false',
        isActive: 'true',
        sortBy: 'sortOrder',
        sortOrder: 'asc',
      });
      return items.map(mapAreaOption).filter((a) => a.label);
    },
    staleTime: 10 * 60 * 1000,
  });

  const data = useMemo(() => {
    const items = query.data ?? [];
    const cityFilter = (city ?? '').trim().toLowerCase();
    if (!cityFilter) return items;
    return items.filter((a) => a.city.toLowerCase() === cityFilter);
  }, [query.data, city]);

  return {
    ...query,
    data,
  };
}
