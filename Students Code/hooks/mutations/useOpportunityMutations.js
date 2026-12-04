import { useMutation, useQueryClient } from '@tanstack/react-query';
import opportunitiesService from '@/lib/api/services/opportunities.service';
import queryKeys from '@/lib/queryKeys';

export function useToggleSaveOpportunity() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, saved }) => {
      if (saved) return opportunitiesService.unsaveOpportunity(id);
      return opportunitiesService.saveOpportunity(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.opportunities.all });
    },
  });
}

export function useSubmitOpportunitySuggestion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload) => opportunitiesService.submitOpportunitySuggestion(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.opportunities.submissions });
    },
  });
}

export function useRecordOpportunityClick() {
  return useMutation({
    mutationFn: (id) => opportunitiesService.recordOpportunityClick(id),
  });
}

export function useRecordOpportunityDownload() {
  return useMutation({
    mutationFn: (id) => opportunitiesService.recordOpportunityDownload(id),
  });
}
