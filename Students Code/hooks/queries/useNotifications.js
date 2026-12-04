import { useQuery } from '@tanstack/react-query';
import notificationsService from '@/lib/api/services/notifications.service';
import { mapNotificationRow } from '@/lib/mappers/notification.mapper';
import { hasSession } from '@/lib/api/auth.storage';
import queryKeys from '@/lib/queryKeys';

/**
 * @param {{ enabled?: boolean, limit?: number }} [options]
 */
export function useNotificationsList(options = {}) {
  const limit = options.limit ?? 20;

  return useQuery({
    queryKey: queryKeys.notifications.list({ limit }),
    queryFn: async () => {
      const { items } = await notificationsService.listNotifications({
        paginated: 'false',
        limit: String(limit),
        sortOrder: 'desc',
      });
      return items.map(mapNotificationRow).filter(Boolean);
    },
    enabled: options.enabled ?? hasSession(),
    staleTime: 30 * 1000,
  });
}

/**
 * @param {{ enabled?: boolean }} [options]
 */
export function useNotificationsUnreadCount(options = {}) {
  return useQuery({
    queryKey: queryKeys.notifications.unread,
    queryFn: async () => {
      const data = await notificationsService.getUnreadCount();
      return data?.unreadCount ?? 0;
    },
    enabled: options.enabled ?? hasSession(),
    staleTime: 15 * 1000,
  });
}

export default useNotificationsList;
