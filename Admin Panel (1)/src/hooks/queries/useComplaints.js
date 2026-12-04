import { useQuery } from '@tanstack/react-query';
import complaintsService from '../../api/services/complaints.service.js';
import { mapComplaintRow, mapComplaintDetail } from '../../lib/mappers/complaint.mapper.js';
import { hasSession } from '../../api/auth.storage.js';
import queryKeys from '../../lib/queryKeys.js';

/**
 * @param {object} [apiFilters]
 */
export function useComplaintsList(apiFilters = {}) {
  return useQuery({
    queryKey: queryKeys.complaints.list(apiFilters),
    queryFn: async () => {
      const { items } = await complaintsService.listComplaints(apiFilters);
      return items.map(mapComplaintRow).filter(Boolean);
    },
    enabled: hasSession(),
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
      const complaint = await complaintsService.getComplaint(id);
      return mapComplaintDetail(complaint);
    },
    enabled: (options.enabled ?? true) && Boolean(id) && hasSession(),
  });
}

export default useComplaintsList;
