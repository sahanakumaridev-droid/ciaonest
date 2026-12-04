import { useQuery } from '@tanstack/react-query';
import notificationsService from '../../api/services/notifications.service.js';
import { mapApiNotification } from '../../lib/mappers/admin.mapper.js';
import { hasSession } from '../../api/auth.storage.js';
import queryKeys from '../../lib/queryKeys.js';

export function useNotificationsList() {
  return useQuery({
    queryKey: queryKeys.notifications.list(),
    queryFn: async () => {
      const { items } = await notificationsService.listNotifications();
      return items.map(mapApiNotification).filter(Boolean);
    },
    enabled: hasSession(),
    staleTime: 20 * 1000,
  });
}

export function useNotificationsUnreadCount() {
  return useQuery({
    queryKey: queryKeys.notifications.unread(),
    queryFn: async () => {
      const data = await notificationsService.getUnreadCount();
      return data?.unreadCount ?? 0;
    },
    enabled: hasSession(),
    staleTime: 20 * 1000,
  });
}

export default useNotificationsList;
