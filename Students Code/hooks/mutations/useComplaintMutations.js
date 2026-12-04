import { useMutation, useQueryClient } from '@tanstack/react-query';
import complaintsService from '@/lib/api/services/complaints.service';
import queryKeys from '@/lib/queryKeys';

export function useCreateComplaint() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload) => complaintsService.createComplaint(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.complaints.list({ mine: true }) });
    },
  });
}
