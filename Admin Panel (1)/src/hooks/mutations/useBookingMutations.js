import { useMutation, useQueryClient } from '@tanstack/react-query';
import bookingsService from '../../api/services/bookings.service.js';
import { mapBookingRow } from '../../lib/mappers/booking.mapper.js';
import queryKeys from '../../lib/queryKeys.js';

export function useUpdateBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...payload }) => {
      const booking = await bookingsService.updateBooking(id, payload);
      return mapBookingRow(booking);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.bookings.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.dashboard });
    },
  });
}
