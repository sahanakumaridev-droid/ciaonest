/**
 * Token persistence for the admin portal.
 */

const ACCESS_KEY = 'cn_admin_access_token';
const REFRESH_KEY = 'cn_admin_refresh_token';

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
 * @param {string} accessToken
 * @param {string} refreshToken
 */
export function setTokens(accessToken, refreshToken) {
  localStorage.setItem(ACCESS_KEY, accessToken);
  localStorage.setItem(REFRESH_KEY, refreshToken);
}

export function clearTokens() {
  localStorage.removeItem(ACCESS_KEY);
  localStorage.removeItem(REFRESH_KEY);
}

/** @returns {boolean} */
export function hasSession() {
  return Boolean(getAccessToken() && getRefreshToken());
}
