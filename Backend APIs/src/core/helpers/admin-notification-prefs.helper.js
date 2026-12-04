'use strict';

const DEFAULT_ADMIN_NOTIFICATION_PREFS = {
  listings: true,
  landlords: true,
  complaints: true,
  reviews: true,
  jobs: true,
  email: false,
};

/**
 * @param {object|null|undefined} prefs
 * @returns {typeof DEFAULT_ADMIN_NOTIFICATION_PREFS}
 */
function normalizeAdminNotificationPrefs(prefs) {
  if (!prefs || typeof prefs !== 'object') {
    return { ...DEFAULT_ADMIN_NOTIFICATION_PREFS };
  }
  return {
    ...DEFAULT_ADMIN_NOTIFICATION_PREFS,
    ...prefs,
  };
}

/**
 * @param {object|null|undefined} prefs
 * @param {string} key
 */
function isAdminPrefEnabled(prefs, key) {
  const normalized = normalizeAdminNotificationPrefs(prefs);
  return Boolean(normalized[key]);
}

module.exports = {
  DEFAULT_ADMIN_NOTIFICATION_PREFS,
  normalizeAdminNotificationPrefs,
  isAdminPrefEnabled,
};
