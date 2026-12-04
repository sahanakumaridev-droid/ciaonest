/**
 * TanStack Query mutations for notifications.
 */

import { useMutation, useQueryClient } from '@tanstack/react-query';
import notificationsService from '../../api/services/notifications.service.js';
import queryKeys from '../../lib/queryKeys.js';

function invalidateNotifications(queryClient) {
  queryClient.invalidateQueries({ queryKey: queryKeys.notifications.all });
}

export function useMarkNotificationRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id) => notificationsService.markRead(id),
    onSuccess: () => invalidateNotifications(queryClient),
  });
}

export function useMarkAllNotificationsRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => notificationsService.markAllRead(),
    onSuccess: () => invalidateNotifications(queryClient),
  });
}

export default useMarkNotificationRead;
