const STORAGE_KEY = 'cn_admin_notif_read';

/**
 * @returns {Set<string>}
 */
export function loadReadNotificationIds() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return new Set();
    const arr = JSON.parse(raw);
    return new Set(Array.isArray(arr) ? arr : []);
  } catch {
    return new Set();
  }
}

/**
 * @param {Set<string>} ids
 */
export function saveReadNotificationIds(ids) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...ids]));
  } catch {
    /* ignore quota errors */
  }
}

export function markNotificationRead(id) {
  const ids = loadReadNotificationIds();
  ids.add(id);
  saveReadNotificationIds(ids);
  return ids;
}

export function markAllNotificationsRead(notificationIds) {
  const ids = loadReadNotificationIds();
  for (const id of notificationIds) ids.add(id);
  saveReadNotificationIds(ids);
  return ids;
}
