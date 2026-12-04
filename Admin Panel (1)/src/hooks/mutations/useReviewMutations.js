import { useMutation, useQueryClient } from '@tanstack/react-query';
import reviewsService from '../../api/services/reviews.service.js';
import { mapReviewDetail } from '../../lib/mappers/review.mapper.js';
import queryKeys from '../../lib/queryKeys.js';

export function useRemoveReview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id) => reviewsService.removeReview(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.reviews.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.dashboard });
      queryClient.invalidateQueries({ queryKey: queryKeys.properties.all });
    },
  });
}

export function useApproveReview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id) => {
      const review = await reviewsService.approveReview(id);
      return mapReviewDetail(review);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.reviews.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.dashboard });
    },
  });
}

export function useRejectReview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, flagReason }) => {
      const review = await reviewsService.rejectReview(id, flagReason);
      return mapReviewDetail(review);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.reviews.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.dashboard });
    },
  });
}

export function useFlagReview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, flagged, flagReason }) => {
      const review = await reviewsService.flagReview(id, { flagged, flagReason });
      return mapReviewDetail(review);
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.reviews.all });
      if (data?.id) {
        queryClient.setQueryData(queryKeys.reviews.detail(data.id), data);
      }
    },
  });
}
