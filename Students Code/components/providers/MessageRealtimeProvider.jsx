'use client';

import { Suspense, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { getSocket, disconnectSocket } from '@/lib/api/socket.client';
import { useMessageSocket } from '@/hooks/useMessageSocket';

function MessageSocketBridge() {
  const { user, isAuthenticated } = useAuth();

  useMessageSocket({
    enabled: isAuthenticated,
    currentUserId: user?.id ?? null,
  });

  return null;
}

/**
 * Maintains Socket.IO while the student session is active.
 */
export default function MessageRealtimeProvider({ children }) {
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated) {
      getSocket();
    } else {
      disconnectSocket();
    }
  }, [isAuthenticated]);

  return (
    <>
      {isAuthenticated && (
        <Suspense fallback={null}>
          <MessageSocketBridge />
        </Suspense>
      )}
      {children}
    </>
  );
}
