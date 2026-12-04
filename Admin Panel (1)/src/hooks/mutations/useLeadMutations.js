import { useMutation, useQueryClient } from '@tanstack/react-query';
import leadsService from '../../api/services/leads.service.js';
import { mapAdminLeadRow } from '../../lib/mappers/lead.mapper.js';
import queryKeys from '../../lib/queryKeys.js';

export function useUpdateLeadStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }) => {
      const lead = await leadsService.updateLeadStatus(id, status);
      return mapAdminLeadRow(lead);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.leads.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.dashboard });
    },
  });
}

export default useUpdateLeadStatus;
