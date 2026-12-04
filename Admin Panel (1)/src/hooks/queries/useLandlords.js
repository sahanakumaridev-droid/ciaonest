import { useQuery } from '@tanstack/react-query';
import landlordsService from '../../api/services/landlords.service.js';
import { mapLandlordRow, mapLandlordDetail } from '../../lib/mappers/landlord.mapper.js';
import { hasSession } from '../../api/auth.storage.js';
import queryKeys from '../../lib/queryKeys.js';

/**
 * @param {object} [apiFilters]
 */
export function useLandlordsList(apiFilters = {}) {
  return useQuery({
    queryKey: queryKeys.landlords.list(apiFilters),
    queryFn: async () => {
      const { items } = await landlordsService.listLandlords(apiFilters);
      return items.map(mapLandlordRow).filter(Boolean);
    },
    enabled: hasSession(),
    staleTime: 30 * 1000,
  });
}

/**
 * @param {number|string|null|undefined} userId
 * @param {{ enabled?: boolean }} [options]
 */
export function useLandlordDetail(userId, options = {}) {
  return useQuery({
    queryKey: queryKeys.landlords.detail(userId),
    queryFn: async () => {
      const profile = await landlordsService.getLandlord(userId);
      return mapLandlordDetail(profile);
    },
    enabled: (options.enabled ?? true) && Boolean(userId) && hasSession(),
  });
}

export default useLandlordsList;
