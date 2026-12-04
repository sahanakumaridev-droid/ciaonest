import { useMutation, useQueryClient } from '@tanstack/react-query';
import bookingsService from '@/lib/api/services/bookings.service';
import { mapStudentBooking } from '@/lib/mappers/booking.mapper';
import queryKeys from '@/lib/queryKeys';

export function useCreateBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload) => {
      const raw = await bookingsService.createBooking(payload);
      return mapStudentBooking(raw);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.bookings.all });
    },
  });
}

export function useCancelBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (bookingId) => {
      const raw = await bookingsService.updateBooking(bookingId, {
        status: 'CANCELLED',
      });
      return mapStudentBooking(raw);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.bookings.all });
    },
  });
}
