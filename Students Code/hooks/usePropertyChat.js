import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useTrackLead } from '@/hooks/useTrackLead';
import { MESSAGING_DISCLAIMER_SESSION_KEY } from '@/lib/properties/messagingPolicy';

/**
 * In-app chat only — shows disclaimer before first message (per session).
 * @param {number|string} propertyId
 */
export function usePropertyChat(propertyId) {
  const router = useRouter();
  const { isAuthenticated, openAuth } = useAuth();
  const { trackLead } = useTrackLead();
  const [disclaimerOpen, setDisclaimerOpen] = useState(false);

  const navigateToChat = useCallback(() => {
    trackLead({ propertyId, channel: 'MESSAGE' });
    router.push(`/dashboard/messages?propertyId=${propertyId}`);
  }, [propertyId, router, trackLead]);

  const requestChat = useCallback(() => {
    if (!isAuthenticated) {
      openAuth('signin');
      return;
    }
    // Disclaimer modal temporarily disabled — open chat directly.
    navigateToChat();
    // if (
    //   typeof window !== 'undefined'
    //   && sessionStorage.getItem(MESSAGING_DISCLAIMER_SESSION_KEY) === '1'
    // ) {
    //   navigateToChat();
    //   return;
    // }
    // setDisclaimerOpen(true);
  }, [isAuthenticated, openAuth, navigateToChat]);

  const acceptDisclaimer = useCallback(
    (rememberSession) => {
      if (rememberSession && typeof window !== 'undefined') {
        sessionStorage.setItem(MESSAGING_DISCLAIMER_SESSION_KEY, '1');
      }
      setDisclaimerOpen(false);
      navigateToChat();
    },
    [navigateToChat],
  );

  const closeDisclaimer = useCallback(() => {
    setDisclaimerOpen(false);
  }, []);

  return {
    requestChat,
    disclaimerOpen,
    acceptDisclaimer,
    closeDisclaimer,
  };
}

export default usePropertyChat;
