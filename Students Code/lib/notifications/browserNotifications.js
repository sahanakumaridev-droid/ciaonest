const PREF_KEY = 'cn_student_msg_notifications';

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
 * @param {{ title: string, body: string, threadId: number|string, onClick?: () => void }} options
 */
export function showMessageNotification({ title, body, threadId, onClick }) {
  if (getNotificationPermission() !== 'granted' || !isNotificationEnabled()) return;

  try {
    const notification = new Notification(title, {
      body,
      icon: '/icon.png',
      tag: `cn-student-msg-${threadId}`,
      renotify: true,
      data: { threadId },
    });

    notification.onclick = () => {
      window.focus();
      onClick?.();
      notification.close();
    };
  } catch {
    /* secure context / permission edge cases */
  }
}
