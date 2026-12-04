import { useMutation, useQueryClient } from '@tanstack/react-query';
import reviewsService from '@/lib/api/services/reviews.service';
import queryKeys from '@/lib/queryKeys';

export function useCreateReview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload) => reviewsService.createReview(payload),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.reviews.list({ mine: true }) });
      if (variables?.propertyId) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.reviews.list({ propertyId: Number(variables.propertyId) }),
        });
      }
      queryClient.invalidateQueries({ queryKey: queryKeys.properties.all });
    },
  });
}
