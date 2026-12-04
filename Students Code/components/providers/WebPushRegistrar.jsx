'use client';

import { useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { subscribeToWebPush } from '@/lib/notifications/pushRegistration';
import { isNotificationEnabled } from '@/lib/notifications/browserNotifications';

/**
 * Re-sync push subscription when the student is logged in and already granted permission.
 */
export default function WebPushRegistrar() {
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (!isAuthenticated) return;
    if (typeof window === 'undefined' || Notification.permission !== 'granted') return;
    if (!isNotificationEnabled()) return;

    subscribeToWebPush().catch(() => {});
  }, [isAuthenticated]);

  return null;
}
