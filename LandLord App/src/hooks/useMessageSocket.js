/**
 * Socket.IO listeners — invalidate TanStack cache on realtime events (no polling).
 */

import { useEffect, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { getSocket, joinThreadRoom, leaveThreadRoom } from '../api/socket.client.js';
import queryKeys from '../lib/queryKeys.js';
import { invalidateMessageThreadLists } from '../lib/messages/cache.js';
import {
  isNotificationEnabled,
  showMessageNotification,
} from '../lib/notifications/browserNotifications.js';
import { showMessageAlert } from '../lib/notifications/pushRegistration.js';

/**
 * @param {{ enabled?: boolean, currentUserId?: number|null, activeThreadId?: number|null }} options
 */
export function useMessageSocket(options = {}) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const prevThreadRef = useRef(null);

  const activeThreadId = options.activeThreadId
    ?? (location.pathname.startsWith('/messages')
      ? Number(searchParams.get('thread')) || null
      : null);

  useEffect(() => {
    if (!options.enabled) return undefined;

    const socket = getSocket();
    if (!socket) return undefined;

    const onConnect = () => {
      if (activeThreadId) joinThreadRoom(activeThreadId);
    };

    const onMessageNew = (payload) => {
      const { threadId, message, thread } = payload ?? {};
      if (!threadId || !message) return;

      invalidateMessageThreadLists(queryClient);
      queryClient.invalidateQueries({ queryKey: queryKeys.messages.thread(threadId) });

      if (message.senderId === options.currentUserId) return;

      const onMessagesPage = location.pathname.startsWith('/messages');
      const isActiveThread = onMessagesPage && activeThreadId === threadId && document.visibilityState === 'visible';
      if (isActiveThread) return;

      if (!isNotificationEnabled()) return;

      const name = thread?.otherParticipant?.fullName ?? 'Student';
      const property = thread?.property?.title ?? 'Property';
      const title = `${name} — ${property}`;
      const body = message.body ?? '';
      const url = `/messages?thread=${threadId}`;

      if (document.hidden || !document.hasFocus()) {
        showMessageAlert({ title, body, url, tag: `thread-${threadId}` }).catch(() => {
          showMessageNotification({ title, body, threadId, onClick: () => navigate(url) });
        });
      } else {
        showMessageNotification({ title, body, threadId, onClick: () => navigate(url) });
      }
    };

    const onThreadRead = ({ threadId }) => {
      if (threadId) {
        queryClient.invalidateQueries({ queryKey: queryKeys.messages.thread(threadId) });
        invalidateMessageThreadLists(queryClient);
      }
    };

    socket.on('connect', onConnect);
    socket.on('message:new', onMessageNew);
    socket.on('thread:read', onThreadRead);

    if (socket.connected && activeThreadId) joinThreadRoom(activeThreadId);

    return () => {
      socket.off('connect', onConnect);
      socket.off('message:new', onMessageNew);
      socket.off('thread:read', onThreadRead);
    };
  }, [
    options.enabled,
    options.currentUserId,
    activeThreadId,
    location.pathname,
    queryClient,
    navigate,
  ]);

  useEffect(() => {
    if (!options.enabled) return undefined;

    const prev = prevThreadRef.current;
    if (prev && prev !== activeThreadId) leaveThreadRoom(prev);
    if (activeThreadId) joinThreadRoom(activeThreadId);
    prevThreadRef.current = activeThreadId;

    return () => {
      if (activeThreadId) leaveThreadRoom(activeThreadId);
    };
  }, [activeThreadId, options.enabled]);
}

export default useMessageSocket;
