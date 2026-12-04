/**
 * TanStack Query mutations for messages.
 */

import { useMutation, useQueryClient } from '@tanstack/react-query';
import messagesService from '../../api/services/messages.service.js';
import { mapChatMessage } from '../../lib/mappers/message.mapper.js';
import { patchThreadUnreadInCache } from '../../lib/messages/cache.js';
import queryKeys from '../../lib/queryKeys.js';

export function useSendMessage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ threadId, body, file }) => messagesService.sendMessage(threadId, { body, file }),
    onSuccess: (msg, { threadId, currentUserId }) => {
      const mapped = mapChatMessage(msg, currentUserId);

      queryClient.setQueryData(queryKeys.messages.thread(threadId), (old) => {
        if (!old) return old;
        const exists = old.messages?.some((m) => m.id === mapped.id);
        if (exists) return old;
        return { ...old, messages: [...(old.messages ?? []), mapped] };
      });

      queryClient.invalidateQueries({
        queryKey: ['messages', 'threads'],
        refetchType: 'none',
      });
    },
  });
}

export function useMarkThreadRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (threadId) => messagesService.markThreadRead(threadId),
    onSuccess: (_detail, threadId) => {
      patchThreadUnreadInCache(queryClient, threadId, 0);
      queryClient.invalidateQueries({ queryKey: queryKeys.landlords.navBadges });
    },
  });
}
