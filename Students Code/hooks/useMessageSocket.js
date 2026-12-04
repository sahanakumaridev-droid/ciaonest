'use client';

import { useEffect, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { usePathname, useSearchParams, useRouter } from 'next/navigation';
import { getSocket, joinThreadRoom, leaveThreadRoom } from '@/lib/api/socket.client';
import queryKeys from '@/lib/queryKeys';
import {
  isNotificationEnabled,
  showMessageNotification,
} from '@/lib/notifications/browserNotifications';
import { showMessageAlert } from '@/lib/notifications/pushRegistration';

/**
 * Socket.IO — invalidate message caches and show alerts on new messages.
 *
 * @param {{ enabled?: boolean, currentUserId?: number|null, activeThreadId?: number|null }} options
 */
export function useMessageSocket(options = {}) {
  const queryClient = useQueryClient();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const prevThreadRef = useRef(null);

  const activeThreadId =
    options.activeThreadId ??
    (pathname?.startsWith('/dashboard/messages')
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

      queryClient.invalidateQueries({ queryKey: queryKeys.messages.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.notifications.all });

      if (message.senderId === options.currentUserId) return;

      const onMessagesPage = pathname?.startsWith('/dashboard/messages');
      const isActiveThread =
        onMessagesPage
        && activeThreadId === threadId
        && document.visibilityState === 'visible'
        && document.hasFocus();
      if (isActiveThread) return;

      if (!isNotificationEnabled()) return;

      const name = thread?.otherParticipant?.fullName ?? 'Landlord';
      const property = thread?.property?.title ?? 'Property';
      const title = `${name} — ${property}`;
      const body = message.body ?? 'You have a new message';
      const url = `/dashboard/messages?thread=${threadId}`;

      if (document.hidden || !document.hasFocus()) {
        showMessageAlert({ title, body, url, tag: `thread-${threadId}` }).catch(() => {
          showMessageNotification({
            title,
            body,
            threadId,
            onClick: () => router.push(url),
          });
        });
      } else {
        showMessageNotification({
          title,
          body,
          threadId,
          onClick: () => router.push(url),
        });
      }
    };

    const onThreadRead = ({ threadId }) => {
      if (threadId) {
        queryClient.invalidateQueries({ queryKey: queryKeys.messages.all });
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
    pathname,
    queryClient,
    router,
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
