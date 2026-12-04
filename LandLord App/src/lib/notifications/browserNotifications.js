/**
 * Browser Notification helpers for landlord portal message alerts.
 */

const PREF_KEY = 'cn_landlord_msg_notifications';

/** Realtime via Socket.IO — polling removed. */
export const MESSAGE_POLL = {
  threads: 0,
  activeThread: 0,
  backgroundThreads: 0,
};

/**
 * @returns {'default'|'granted'|'denied'|'unsupported'}
 */
export function getNotificationPermission() {
  if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
  return Notification.permission;
}

/** @returns {boolean} */
export function isNotificationEnabled() {
  try {
    return localStorage.getItem(PREF_KEY) === 'true';
  } catch {
    return false;
  }
}

/** @param {boolean} enabled */
export function setNotificationEnabled(enabled) {
  localStorage.setItem(PREF_KEY, enabled ? 'true' : 'false');
}

/**
 * Request browser notification permission.
 * @returns {Promise<'granted'|'denied'|'default'|'unsupported'>}
 */
export async function requestNotificationPermission() {
  if (getNotificationPermission() === 'unsupported') return 'unsupported';
  if (Notification.permission === 'granted') {
    setNotificationEnabled(true);
    return 'granted';
  }
  if (Notification.permission === 'denied') return 'denied';

  const result = await Notification.requestPermission();
  if (result === 'granted') setNotificationEnabled(true);
  return result;
}

/**
 * Show a browser notification for a new chat message.
 * @param {{ title: string, body: string, threadId: number|string, onClick?: () => void }} options
 */
export function showMessageNotification({ title, body, threadId, onClick }) {
  if (getNotificationPermission() !== 'granted' || !isNotificationEnabled()) return;
  if (document.visibilityState === 'visible' && !document.hidden) {
    // Still notify if user is on a different route — caller decides; skip duplicate in-chat
  }

  try {
    const notification = new Notification(title, {
      body,
      icon: '/icon.png',
      tag: `cn-msg-${threadId}`,
      renotify: true,
      data: { threadId },
    });

    notification.onclick = () => {
      window.focus();
      onClick?.();
      notification.close();
    };
  } catch {
    // Some browsers block notifications outside secure context
  }
}
