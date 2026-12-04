/**
 * TanStack Query mutations for bookings.
 */

import { useMutation, useQueryClient } from '@tanstack/react-query';
import bookingsService from '../../api/services/bookings.service.js';
import queryKeys from '../../lib/queryKeys.js';

export function useUpdateBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }) => bookingsService.update(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.bookings.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.landlords.navBadges });
      queryClient.invalidateQueries({ queryKey: queryKeys.landlords.dashboard });
    },
  });
}

export function useMarkBooked() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }) => bookingsService.markBooked(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.bookings.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.properties.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.landlords.navBadges });
      queryClient.invalidateQueries({ queryKey: queryKeys.landlords.dashboard });
    },
  });
}
