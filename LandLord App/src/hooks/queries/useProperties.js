/**
 * TanStack Query hooks for property listings.
 */

import { useQuery } from '@tanstack/react-query';
import propertiesService from '../../api/services/properties.service.js';
import { mapPropertyDetail, mapPropertyListing } from '../../lib/mappers/property.mapper.js';
import { hasSession } from '../../api/auth.storage.js';
import queryKeys from '../../lib/queryKeys.js';

/**
 * @param {object} [filters]
 * @param {{ enabled?: boolean }} [options]
 */
export function usePropertiesList(filters = {}, options = {}) {
  return useQuery({
    queryKey: queryKeys.properties.list(filters),
    queryFn: async () => {
      const { items } = await propertiesService.list({ paginated: 'false', ...filters });
      return items.map(mapPropertyListing);
    },
    enabled: options.enabled ?? hasSession(),
    staleTime: 20 * 1000,
  });
}

/**
 * @param {number|string|null|undefined} id
 * @param {{ enabled?: boolean }} [options]
 */
export function usePropertyDetail(id, options = {}) {
  return useQuery({
    queryKey: queryKeys.properties.detail(id),
    queryFn: async () => {
      const property = await propertiesService.getById(id);
      return mapPropertyDetail(property);
    },
    enabled: (options.enabled ?? true) && Boolean(id) && hasSession(),
  });
}

/**
 * @param {number|string|null|undefined} id
 * @param {{ days?: number }} [params]
 */
export function usePropertyAnalytics(id, params = {}) {
  return useQuery({
    queryKey: queryKeys.properties.analytics(id, params.days ?? 30),
    queryFn: () => propertiesService.analytics(id, params),
    enabled: Boolean(id) && hasSession(),
    staleTime: 60 * 1000,
  });
}

export default usePropertiesList;
