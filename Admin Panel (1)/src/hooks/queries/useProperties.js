import { useQuery } from '@tanstack/react-query';
import propertiesService from '../../api/services/properties.service.js';
import { mapPropertyRow, mapPropertyDetail } from '../../lib/mappers/property.mapper.js';
import { hasSession } from '../../api/auth.storage.js';
import queryKeys from '../../lib/queryKeys.js';

/**
 * @param {object} [apiFilters]
 */
export function usePropertiesList(apiFilters = {}) {
  return useQuery({
    queryKey: queryKeys.properties.list(apiFilters),
    queryFn: async () => {
      const { items } = await propertiesService.listProperties(apiFilters);
      return items.map(mapPropertyRow).filter(Boolean);
    },
    enabled: hasSession(),
    staleTime: 30 * 1000,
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
      const property = await propertiesService.getProperty(id);
      return mapPropertyDetail(property);
    },
    enabled: (options.enabled ?? true) && Boolean(id) && hasSession(),
  });
}

export function usePropertiesReportQueue() {
  return useQuery({
    queryKey: queryKeys.properties.reportQueue,
    queryFn: async () => {
      const { items } = await propertiesService.listPropertyReportQueue();
      return items.map(mapPropertyRow).filter(Boolean);
    },
    enabled: hasSession(),
    staleTime: 30 * 1000,
  });
}

export default usePropertiesList;
