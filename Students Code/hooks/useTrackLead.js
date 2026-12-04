import { useCallback, useRef } from 'react';
import leadsService from '@/lib/api/services/leads.service';

/**
 * Fire-and-forget lead tracking (VIEW deduped per property per mount session).
 */
export function useTrackLead() {
  const viewedRef = useRef(new Set());

  const trackLead = useCallback(async (payload) => {
    try {
      await leadsService.trackLead({
        propertyId: payload.propertyId,
        channel: payload.channel,
        guestName: payload.guestName,
        guestPhone: payload.guestPhone,
      });
    } catch {
      /* analytics — do not block UI */
    }
  }, []);

  const trackViewOnce = useCallback(
    (propertyId) => {
      const key = String(propertyId);
      if (viewedRef.current.has(key)) return;
      viewedRef.current.add(key);
      trackLead({ propertyId, channel: 'VIEW' });
    },
    [trackLead],
  );

  return { trackLead, trackViewOnce };
}

export default useTrackLead;
