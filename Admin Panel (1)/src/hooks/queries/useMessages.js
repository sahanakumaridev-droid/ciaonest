import { useQuery } from '@tanstack/react-query';
import messagesService from '../../api/services/messages.service.js';
import { mapAdminThreadInbox, mapAdminThreadDetail } from '../../lib/mappers/message.mapper.js';
import { hasSession } from '../../api/auth.storage.js';
import queryKeys from '../../lib/queryKeys.js';

/**
 * @param {object} [filters]
 */
export function useAdminMessageThreads(filters = {}) {
  return useQuery({
    queryKey: queryKeys.messages.list(filters),
    queryFn: async () => {
      const { items } = await messagesService.listThreads(filters);
      return items.map(mapAdminThreadInbox).filter(Boolean);
    },
    enabled: hasSession(),
    staleTime: 15 * 1000,
    refetchInterval: 30 * 1000,
  });
}

/**
 * @param {number|string|null|undefined} threadId
 * @param {{ enabled?: boolean }} [options]
 */
export function useAdminMessageThread(threadId, options = {}) {
  return useQuery({
    queryKey: queryKeys.messages.thread(threadId),
    queryFn: async () => {
      const detail = await messagesService.getThread(threadId);
      return mapAdminThreadDetail(detail);
    },
    enabled: (options.enabled ?? true) && Boolean(threadId) && hasSession(),
    staleTime: 10 * 1000,
    refetchInterval: 20 * 1000,
  });
}
