/**
 * Map API user (auth/me) to admin UI user shape.
 */

/**
 * @param {object|null} apiUser
 */
const DEFAULT_NOTIFICATION_PREFS = {
  listings: true,
  landlords: true,
  complaints: true,
  reviews: true,
  jobs: false,
  email: false,
};

export function mapAdminUser(apiUser) {
  if (!apiUser) return null;

  const fallbackName = apiUser.email?.split('@')[0] ?? 'Admin';
  const derived =
    fallbackName.replace(/\./g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) || 'Admin';

  return {
    id: apiUser.id,
    email: apiUser.email,
    role: apiUser.role,
    status: apiUser.status,
    name: apiUser.displayName?.trim() || derived,
    notificationPrefs: {
      ...DEFAULT_NOTIFICATION_PREFS,
      ...(apiUser.notificationPrefs && typeof apiUser.notificationPrefs === 'object'
        ? apiUser.notificationPrefs
        : {}),
    },
    avatar: null,
  };
}

export default mapAdminUser;
