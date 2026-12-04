import { useMutation, useQueryClient } from '@tanstack/react-query';
import opportunitiesService from '../../api/services/opportunities.service.js';
import queryKeys from '../../lib/queryKeys.js';

export function useCreateOpportunity() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ payload, files }) => opportunitiesService.createOpportunity(payload, files),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.opportunities.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.dashboard });
    },
  });
}

export function useUpdateOpportunity() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload, files }) => opportunitiesService.updateOpportunity(id, payload, files),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.opportunities.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.dashboard });
    },
  });
}
