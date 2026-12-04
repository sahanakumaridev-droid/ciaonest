import { useEffect } from 'react';
import { useAuth } from './AuthContext.jsx';
import { getSocket, disconnectSocket } from '../api/socket.client.js';
import { useMessageSocket } from '../hooks/useMessageSocket.js';

/**
 * Maintains Socket.IO connection app-wide and handles realtime message cache updates.
 */
export function MessageRealtimeProvider({ children }) {
  const { user, isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated) {
      getSocket();
    } else {
      disconnectSocket();
    }
  }, [isAuthenticated]);

  useMessageSocket({
    enabled: isAuthenticated,
    currentUserId: user?.id ?? null,
  });

  return children;
}

export default MessageRealtimeProvider;
