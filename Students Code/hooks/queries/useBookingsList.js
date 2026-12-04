import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import bookingsService from '@/lib/api/services/bookings.service';
import { mapStudentBooking } from '@/lib/mappers/booking.mapper';
import queryKeys from '@/lib/queryKeys';

const PAGE_SIZE = 10;

/**
 * Paginated student bookings for dashboard.
 *
 * @param {{ status?: string, enabled?: boolean }} [options]
 */
export function useBookingsList({ status, enabled = true } = {}) {
  const [page, setPage] = useState(1);

  const query = useQuery({
    queryKey: queryKeys.bookings.list({ status, page, limit: PAGE_SIZE }),
    queryFn: async () => {
      const params = {
        paginated: 'true',
        page,
        limit: PAGE_SIZE,
        sortOrder: 'desc',
      };
      if (status) params.status = status;
      const { items, meta } = await bookingsService.listBookings(params);
      return {
        items: items.map(mapStudentBooking).filter(Boolean),
        meta: meta ?? {},
      };
    },
    enabled,
    staleTime: 30 * 1000,
    placeholderData: (prev) => prev,
  });

  const bookings = query.data?.items ?? [];
  const meta = query.data?.meta ?? {};
  const totalPages = meta.totalPages ?? 1;
  const total = meta.total ?? bookings.length;

  const hasNextPage = page < totalPages;
  const hasPrevPage = page > 1;

  return {
    bookings,
    total,
    page,
    setPage,
    hasNextPage,
    hasPrevPage,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isError: query.isError,
    refetch: query.refetch,
  };
}

/**
 * All bookings (unpaginated) — for nav badge counts.
 *
 * @param {{ enabled?: boolean }} [options]
 */
export function useBookingsSummary({ enabled = true } = {}) {
  return useQuery({
    queryKey: queryKeys.bookings.list({ summary: true }),
    queryFn: async () => {
      const { items } = await bookingsService.listBookings({ paginated: 'false' });
      return items.map(mapStudentBooking).filter(Boolean);
    },
    enabled,
    staleTime: 60 * 1000,
  });
}

export default useBookingsList;
