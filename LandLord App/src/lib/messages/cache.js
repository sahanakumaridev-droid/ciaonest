/**
 * Keep message thread list caches in sync (summary sidebar, paginated inbox, etc.).
 */

import queryKeys from '../queryKeys.js';

/**
 * @param {import('@tanstack/react-query').QueryClient} queryClient
 * @param {number} threadId
 * @param {number} unreadCount
 */
export function patchThreadUnreadInCache(queryClient, threadId, unreadCount) {
  queryClient.setQueryData(queryKeys.messages.thread(threadId), (old) => {
    if (!old) return old;
    return { ...old, unreadCount };
  });

  const patchRow = (row) => {
    if (!row || row.id !== threadId) return row;
    return { ...row, unreadCount, unread: unreadCount > 0 };
  };

  queryClient.setQueriesData(
    { queryKey: ['messages', 'threads'] },
    (old) => {
      if (!old) return old;
      if (Array.isArray(old)) {
        return old.map(patchRow);
      }
      if (Array.isArray(old.items)) {
        return { ...old, items: old.items.map(patchRow) };
      }
      return old;
    },
  );
}

/**
 * @param {import('@tanstack/react-query').QueryClient} queryClient
 */
export function invalidateMessageThreadLists(queryClient) {
  queryClient.invalidateQueries({ queryKey: ['messages', 'threads'] });
}

export default patchThreadUnreadInCache;
