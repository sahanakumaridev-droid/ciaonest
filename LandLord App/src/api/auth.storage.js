/**
 * Token persistence for the landlord portal.
 * Access token is sent on each request; refresh token is used by axios interceptor.
 */

const ACCESS_KEY = 'cn_landlord_access_token';
const REFRESH_KEY = 'cn_landlord_refresh_token';

/** @returns {string|null} */
export function getAccessToken() {
  try {
    return localStorage.getItem(ACCESS_KEY);
  } catch {
    return null;
  }
}

/** @returns {string|null} */
export function getRefreshToken() {
  try {
    return localStorage.getItem(REFRESH_KEY);
  } catch {
    return null;
  }
}

/**
 * Persist token pair after login / register / refresh.
 * @param {string} accessToken
 * @param {string} refreshToken
 */
export function setTokens(accessToken, refreshToken) {
  localStorage.setItem(ACCESS_KEY, accessToken);
  localStorage.setItem(REFRESH_KEY, refreshToken);
}

/** Clear session tokens on logout or auth failure. */
export function clearTokens() {
  localStorage.removeItem(ACCESS_KEY);
  localStorage.removeItem(REFRESH_KEY);
}

/** @returns {boolean} */
export function hasSession() {
  return Boolean(getAccessToken() && getRefreshToken());
}
