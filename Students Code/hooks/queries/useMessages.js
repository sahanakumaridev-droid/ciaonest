import { useQuery } from '@tanstack/react-query';
import messagesService from '@/lib/api/services/messages.service';
import { mapThreadInbox, mapThreadDetail } from '@/lib/mappers/message.mapper';
import { hasSession } from '@/lib/api/auth.storage';
import queryKeys from '@/lib/queryKeys';
import { usePaginatedList } from '@/hooks/usePaginatedList';

const INBOX_PAGE_SIZE = 15;

/**
 * Lightweight inbox for nav badges (unread totals).
 *
 * @param {{ enabled?: boolean, currentUserId?: number|null }} [options]
 */
export function useMessageThreadsSummary(options = {}) {
  return useQuery({
    queryKey: queryKeys.messages.threads('summary'),
    queryFn: async () => {
      const { items } = await messagesService.listThreads({
        paginated: 'false',
        limit: '50',
        sortOrder: 'desc',
      });
      return items.map((t) => mapThreadInbox(t, options.currentUserId)).filter(Boolean);
    },
    enabled: (options.enabled ?? hasSession()) && hasSession(),
    staleTime: 30 * 1000,
  });
}

/**
 * Paginated inbox with optional server search.
 *
 * @param {{
 *   enabled?: boolean,
 *   currentUserId?: number|null,
 *   search?: string,
 * }} [options]
 */
export function useMessageThreadsPaginated(options = {}) {
  const search = options.search?.trim() ?? '';

  return usePaginatedList({
    queryKey: queryKeys.messages.threads('inbox', { search }),
    enabled: options.enabled ?? hasSession(),
    initialLimit: INBOX_PAGE_SIZE,
    fetchPage: async ({ page, limit }) => {
      const params = {
        paginated: 'true',
        page,
        limit,
        sortOrder: 'desc',
      };
      if (search) params.search = search;
      const { items, meta } = await messagesService.listThreads(params);
      return {
        items: items.map((t) => mapThreadInbox(t, options.currentUserId)).filter(Boolean),
        meta: meta ?? {},
      };
    },
  });
}

/** @deprecated Use useMessageThreadsPaginated or useMessageThreadsSummary */
export function useMessageThreads(options = {}) {
  return useMessageThreadsSummary(options);
}

/**
 * @param {number|string|null|undefined} threadId
 * @param {{ enabled?: boolean, currentUserId?: number|null }} [options]
 */
export function useMessageThread(threadId, options = {}) {
  return useQuery({
    queryKey: queryKeys.messages.thread(threadId),
    queryFn: async () => {
      const detail = await messagesService.getThread(threadId);
      return mapThreadDetail(detail, options.currentUserId);
    },
    enabled: (options.enabled ?? true) && Boolean(threadId) && hasSession(),
    staleTime: 10 * 1000,
  });
}

export default useMessageThreads;
