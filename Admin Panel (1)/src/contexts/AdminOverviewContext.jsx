import { createContext, useContext, useMemo, useCallback } from 'react';
import { useAdminDashboard } from '../hooks/queries/useAdminDashboard.js';
import { useNotificationsList } from '../hooks/queries/useNotifications.js';
import {
  useMarkNotificationRead,
  useMarkAllNotificationsRead,
} from '../hooks/mutations/useNotificationMutations.js';
import { mapNavBadges } from '../lib/mappers/admin.mapper.js';

const AdminOverviewContext = createContext(null);

function isPersistedNotificationId(id) {
  return typeof id === 'number' || (typeof id === 'string' && /^\d+$/.test(id));
}

export function AdminOverviewProvider({ children }) {
  const { data, isLoading: overviewLoading, refetch } = useAdminDashboard();
  const { data: notifications = [], isLoading: notificationsLoading } = useNotificationsList();
  const markReadMutation = useMarkNotificationRead();
  const markAllReadMutation = useMarkAllNotificationsRead();

  const navBadges = useMemo(() => mapNavBadges(data), [data]);

  const markRead = useCallback(
    (id) => {
      if (!isPersistedNotificationId(id)) return;
      markReadMutation.mutate(id);
    },
    [markReadMutation],
  );

  const markAllRead = useCallback(() => {
    markAllReadMutation.mutate();
  }, [markAllReadMutation]);

  const dismiss = useCallback(
    (id) => {
      markRead(id);
    },
    [markRead],
  );

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications],
  );

  const value = useMemo(
    () => ({
      navBadges,
      notifications,
      unreadCount,
      isLoading: overviewLoading || notificationsLoading,
      refetchOverview: refetch,
      markRead,
      markAllRead,
      dismiss,
    }),
    [
      navBadges,
      notifications,
      unreadCount,
      overviewLoading,
      notificationsLoading,
      refetch,
      markRead,
      markAllRead,
      dismiss,
    ],
  );

  return (
    <AdminOverviewContext.Provider value={value}>{children}</AdminOverviewContext.Provider>
  );
}

export function useAdminOverview() {
  const ctx = useContext(AdminOverviewContext);
  if (!ctx) {
    throw new Error('useAdminOverview must be used within AdminOverviewProvider');
  }
  return ctx;
}

export default AdminOverviewContext;
