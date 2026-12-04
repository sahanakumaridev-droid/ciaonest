import { useMutation, useQueryClient } from '@tanstack/react-query';
import areasService from '../../api/services/areas.service.js';
import universitiesService from '../../api/services/universities.service.js';
import queryKeys from '../../lib/queryKeys.js';

export function useCreateArea() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload) => areasService.createArea(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.areas.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.universities.all });
    },
  });
}

export function useCreateUniversity() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload) => universitiesService.createUniversity(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.universities.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.areas.all });
    },
  });
}
