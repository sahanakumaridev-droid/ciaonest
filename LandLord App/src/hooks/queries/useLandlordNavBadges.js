/**
 * Lightweight nav badge counts from dashboard overview.
 */

import { useQuery } from '@tanstack/react-query';
import landlordsService from '../../api/services/landlords.service.js';
import { mapLandlordNavBadges } from '../../lib/mappers/dashboard.mapper.js';
import { hasSession } from '../../api/auth.storage.js';
import queryKeys from '../../lib/queryKeys.js';

/**
 * @param {{ enabled?: boolean }} [options]
 */
export function useLandlordNavBadges(options = {}) {
  return useQuery({
    queryKey: queryKeys.landlords.navBadges,
    queryFn: async () => {
      const raw = await landlordsService.getDashboardOverview();
      return mapLandlordNavBadges(raw);
    },
    enabled: options.enabled ?? hasSession(),
    staleTime: 30 * 1000,
  });
}

export default useLandlordNavBadges;
