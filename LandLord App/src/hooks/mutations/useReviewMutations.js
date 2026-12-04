/**
 * TanStack Query mutations for reviews.
 */

import { useMutation, useQueryClient } from '@tanstack/react-query';
import reviewsService from '../../api/services/reviews.service.js';
import queryKeys from '../../lib/queryKeys.js';

export function useReplyToReview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, landlordReply }) => reviewsService.reply(id, { landlordReply }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reviews'] });
      queryClient.invalidateQueries({ queryKey: queryKeys.landlords.navBadges });
      queryClient.invalidateQueries({ queryKey: queryKeys.landlords.dashboard });
    },
  });
}
