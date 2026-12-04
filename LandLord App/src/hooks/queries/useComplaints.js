/**
 * TanStack Query hooks for complaints.
 */

import { useQuery } from '@tanstack/react-query';
import complaintsService from '../../api/services/complaints.service.js';
import { mapComplaintRow, mapComplaintDetail } from '../../lib/mappers/complaint.mapper.js';
import { hasSession } from '../../api/auth.storage.js';
import queryKeys from '../../lib/queryKeys.js';

/**
 * @param {object} [filters]
 * @param {{ enabled?: boolean }} [options]
 */
export function useComplaintsList(filters = {}, options = {}) {
  return useQuery({
    queryKey: queryKeys.complaints.list(filters),
    queryFn: async () => {
      const { items } = await complaintsService.list({ paginated: 'false', ...filters });
      return items.map(mapComplaintRow);
    },
    enabled: options.enabled ?? hasSession(),
    staleTime: 30 * 1000,
  });
}

/**
 * @param {number|string|null|undefined} id
 * @param {{ enabled?: boolean }} [options]
 */
export function useComplaintDetail(id, options = {}) {
  return useQuery({
    queryKey: queryKeys.complaints.detail(id),
    queryFn: async () => {
      const data = await complaintsService.getById(id);
      return mapComplaintDetail(data);
    },
    enabled: (options.enabled ?? true) && Boolean(id) && hasSession(),
  });
}

export default useComplaintsList;
