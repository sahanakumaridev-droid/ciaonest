import { useMemo } from 'react';
import { useSavedProperties } from '@/hooks/queries/useSavedProperties';
import { useBookingsSummary } from '@/hooks/queries/useBookingsList';
import { useMessageThreadsSummary } from '@/hooks/queries/useMessages';

/**
 * Recent dashboard activity synthesized from API data (no localStorage mock).
 */
export function useDashboardActivity({ enabled = true } = {}) {
  const { data: saved = [] } = useSavedProperties({ enabled });
  const { data: bookings = [] } = useBookingsSummary({ enabled });
  const { data: threads = [] } = useMessageThreadsSummary({ enabled });

  return useMemo(() => {
    const items = [];

    for (const t of threads) {
      if (!t.lastMessageAt) continue;
      items.push({
        id: `msg_${t.id}`,
        type: 'message',
        message: `Message with ${t.landlordName ?? 'landlord'} about ${t.property ?? 'a listing'}`,
        createdAt: t.lastMessageAt,
      });
    }

    for (const b of bookings) {
      if (!b.createdAt) continue;
      items.push({
        id: `booking_${b.id}`,
        type: 'viewing',
        message: `${b.label ?? 'Booking'} — ${b.property?.title ?? 'property'}`,
        createdAt: b.createdAt,
        propertyId: b.propertyId,
      });
    }

    for (const p of saved) {
      items.push({
        id: `saved_${p.id}`,
        type: 'saved',
        message: `Saved ${p.title ?? 'a property'}`,
        createdAt: p.addedAt ?? p._raw?.createdAt ?? new Date().toISOString(),
        propertyId: p.id,
      });
    }

    return items
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 20);
  }, [saved, bookings, threads]);
}

export default useDashboardActivity;
