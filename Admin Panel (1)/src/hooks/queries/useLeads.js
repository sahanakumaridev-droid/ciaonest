import { useQuery } from '@tanstack/react-query';
import leadsService from '../../api/services/leads.service.js';
import { mapAdminLeadRow } from '../../lib/mappers/lead.mapper.js';
import { hasSession } from '../../api/auth.storage.js';
import queryKeys from '../../lib/queryKeys.js';

/**
 * @param {object} [apiFilters]
 */
export function useLeadsList(apiFilters = {}) {
  return useQuery({
    queryKey: queryKeys.leads.list(apiFilters),
    queryFn: async () => {
      const { items } = await leadsService.listLeads(apiFilters);
      return items.map(mapAdminLeadRow).filter(Boolean);
    },
    enabled: hasSession(),
    staleTime: 30 * 1000,
  });
}

export default useLeadsList;
