/**
 * TanStack Query mutations for complaints.
 */

import { useMutation, useQueryClient } from '@tanstack/react-query';
import complaintsService from '../../api/services/complaints.service.js';
import queryKeys from '../../lib/queryKeys.js';

export function useAddComplaintResponse() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, body }) => complaintsService.addResponse(id, { body }),
    onSuccess: (_result, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['complaints'] });
      queryClient.invalidateQueries({ queryKey: queryKeys.complaints.detail(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.landlords.navBadges });
      queryClient.invalidateQueries({ queryKey: queryKeys.landlords.dashboard });
    },
  });
}
