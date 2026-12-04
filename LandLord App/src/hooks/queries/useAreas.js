import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import areasService from '../../api/services/areas.service.js';
import queryKeys from '../../lib/queryKeys.js';

/**
 * Active areas for a city (dropdowns). Pass city id from useCities().
 * @param {number|string|null|undefined} cityId
 * @param {{ enabled?: boolean }} [options]
 */
export function useAreas(cityId, options = {}) {
  const id = cityId != null && cityId !== '' ? Number(cityId) : null;

  return useQuery({
    queryKey: queryKeys.areas.list({ cityId: id, isActive: true }),
    queryFn: async () => {
      const { items } = await areasService.listAreas({ cityId: id, isActive: 'true' });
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

/**
 * Resolve city id from city name (form stores name like registration).
 * @param {string} cityName
 * @param {Array<{ id: number, name: string }>} cities
 */
export function useCityId(cityName, cities = []) {
  return useMemo(
    () => cities.find((c) => c.name === cityName)?.id ?? null,
    [cityName, cities],
  );
}

/**
 * Resolve area id from area name (form stores name).
 * @param {string} areaName
 * @param {Array<{ id: number, name: string }>} areas
 */
export function useAreaId(areaName, areas = []) {
  return useMemo(
    () => areas.find((a) => a.name === areaName)?.id ?? null,
    [areaName, areas],
  );
}

export default useAreas;
