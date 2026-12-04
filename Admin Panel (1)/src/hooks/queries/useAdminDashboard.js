import { useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import adminService from '../../api/services/admin.service.js';
import { mapAdminDashboardOverview } from '../../lib/mappers/dashboard.mapper.js';
import { hasSession } from '../../api/auth.storage.js';
import queryKeys from '../../lib/queryKeys.js';

/**
 * @param {{ enabled?: boolean }} [options]
 */
export function useAdminDashboard(options = {}) {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: queryKeys.admin.dashboard,
    queryFn: async () => {
      const raw = await adminService.getOverview();
      return mapAdminDashboardOverview(raw);
    },
    enabled: options.enabled ?? hasSession(),
    staleTime: 60 * 1000,
  });

  useEffect(() => {
    if (query.isSuccess) {
      queryClient.invalidateQueries({ queryKey: queryKeys.notifications.all });
    }
  }, [query.isSuccess, queryClient]);

  return query;
}

export default useAdminDashboard;
