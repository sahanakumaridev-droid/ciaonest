import { useMutation, useQueryClient } from '@tanstack/react-query';
import notificationsService from '@/lib/api/services/notifications.service';
import queryKeys from '@/lib/queryKeys';

export function useMarkNotificationRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id) => notificationsService.markNotificationRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.notifications.list({}) });
      queryClient.invalidateQueries({ queryKey: queryKeys.notifications.unread });
    },
  });
}

export function useMarkAllNotificationsRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => notificationsService.markAllNotificationsRead(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.notifications.list({}) });
      queryClient.invalidateQueries({ queryKey: queryKeys.notifications.unread });
    },
  });
}
