/**
 * TanStack Query hook — landlord dashboard overview.
 */

import { useQuery } from '@tanstack/react-query';
import landlordsService from '../../api/services/landlords.service.js';
import { mapDashboardOverview } from '../../lib/mappers/dashboard.mapper.js';
import { hasSession } from '../../api/auth.storage.js';
import queryKeys from '../../lib/queryKeys.js';

/**
 * @param {{ enabled?: boolean }} [options]
 */
export function useDashboardOverview(options = {}) {
  return useQuery({
    queryKey: queryKeys.landlords.dashboard,
    queryFn: async () => {
      const raw = await landlordsService.getDashboardOverview();
      return mapDashboardOverview(raw);
    },
    enabled: options.enabled ?? hasSession(),
    staleTime: 60 * 1000,
  });
}

export default useDashboardOverview;
