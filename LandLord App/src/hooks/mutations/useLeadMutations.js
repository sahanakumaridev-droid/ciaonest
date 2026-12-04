/**
 * TanStack Query mutations for leads.
 */

import { useMutation, useQueryClient } from '@tanstack/react-query';
import leadsService from '../../api/services/leads.service.js';
import { mapLeadRow } from '../../lib/mappers/lead.mapper.js';
import queryKeys from '../../lib/queryKeys.js';

export function useUpdateLeadStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status }) => leadsService.updateStatus(id, { status }),
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.leads.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.landlords.navBadges });
      queryClient.invalidateQueries({ queryKey: queryKeys.landlords.dashboard });
      return mapLeadRow(result.data);
    },
  });
}
