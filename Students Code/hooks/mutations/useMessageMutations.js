import { useMutation, useQueryClient } from '@tanstack/react-query';
import messagesService from '@/lib/api/services/messages.service';
import { mapChatMessage, mapThreadDetail } from '@/lib/mappers/message.mapper';
import queryKeys from '@/lib/queryKeys';

function patchThreadUnread(queryClient, threadId, unreadCount) {
  queryClient.setQueryData(queryKeys.messages.thread(threadId), (old) => {
    if (!old) return old;
    return { ...old, unreadCount };
  });
  queryClient.invalidateQueries({ queryKey: queryKeys.messages.all });
}

export function useSendMessage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ threadId, body, file }) =>
      messagesService.sendMessage(threadId, { body, file }),
    onSuccess: (msg, { threadId, currentUserId }) => {
      const mapped = mapChatMessage(msg, currentUserId);
      if (!mapped) return;

      queryClient.setQueryData(queryKeys.messages.thread(threadId), (old) => {
        if (!old) return old;
        const exists = old.messages?.some((m) => m.id === mapped.id);
        if (exists) return old;
        return { ...old, messages: [...(old.messages ?? []), mapped] };
      });

      queryClient.invalidateQueries({ queryKey: queryKeys.messages.all });
    },
  });
}

export function useMarkThreadRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (threadId) => messagesService.markThreadRead(threadId),
    onSuccess: (_detail, threadId) => {
      patchThreadUnread(queryClient, threadId, 0);
    },
  });
}

export function useCreateMessageThread() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ propertyId, body }) =>
      messagesService.createThread({ propertyId, body }),
    onSuccess: (detail, { currentUserId }) => {
      const mapped = mapThreadDetail(detail, currentUserId);
      if (mapped?.id) {
        queryClient.setQueryData(queryKeys.messages.thread(mapped.id), mapped);
      }
      queryClient.invalidateQueries({ queryKey: queryKeys.messages.all });
    },
  });
}
