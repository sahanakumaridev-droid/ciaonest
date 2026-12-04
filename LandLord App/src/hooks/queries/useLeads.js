/**
 * TanStack Query hooks for leads inbox.
 */

import { useQuery } from '@tanstack/react-query';
import leadsService from '../../api/services/leads.service.js';
import { mapLeadRow } from '../../lib/mappers/lead.mapper.js';
import { hasSession } from '../../api/auth.storage.js';
import queryKeys from '../../lib/queryKeys.js';

/**
 * @param {object} [filters]
 * @param {{ enabled?: boolean }} [options]
 */
export function useLeadsList(filters = {}, options = {}) {
  return useQuery({
    queryKey: queryKeys.leads.list(filters),
    queryFn: async () => {
      const { items } = await leadsService.list({ paginated: 'false', ...filters });
      return items.map(mapLeadRow);
    },
    enabled: options.enabled ?? hasSession(),
    staleTime: 20 * 1000,
  });
}

export default useLeadsList;
