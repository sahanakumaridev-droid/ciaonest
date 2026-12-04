/**
 * TanStack Query hooks for in-app notifications.
 */

import { useQuery } from '@tanstack/react-query';
import notificationsService from '../../api/services/notifications.service.js';
import { mapNotificationRow } from '../../lib/mappers/notification.mapper.js';
import { hasSession } from '../../api/auth.storage.js';
import queryKeys from '../../lib/queryKeys.js';

/**
 * Recent notifications for the header dropdown.
 *
 * @param {{ enabled?: boolean, limit?: number }} [options]
 */
export function useNotificationsList(options = {}) {
  const limit = options.limit ?? 20;

  return useQuery({
    queryKey: queryKeys.notifications.list({ limit }),
    queryFn: async () => {
      const { items } = await notificationsService.list({
        paginated: 'false',
        limit: String(limit),
      });
      return items.map(mapNotificationRow).filter(Boolean);
    },
    enabled: options.enabled ?? hasSession(),
    staleTime: 30 * 1000,
  });
}

/**
 * Unread badge count (header bell).
 *
 * @param {{ enabled?: boolean }} [options]
 */
export function useNotificationsUnreadCount(options = {}) {
  return useQuery({
    queryKey: queryKeys.notifications.unreadCount,
    queryFn: async () => {
      const data = await notificationsService.getUnreadCount();
      return data?.unreadCount ?? 0;
    },
    enabled: options.enabled ?? hasSession(),
    staleTime: 15 * 1000,
  });
}

export default useNotificationsList;
