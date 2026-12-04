const ACCESS_KEY = 'cn_student_access_token';
const REFRESH_KEY = 'cn_student_refresh_token';

/** Legacy mock user keys — cleared when JWT session starts */
const LEGACY_USER_KEYS = ['cn_student_user', 'ciaonest_auth'];

export function getAccessToken() {
  try {
    return localStorage.getItem(ACCESS_KEY);
  } catch {
    return null;
  }
}

export function getRefreshToken() {
  try {
    return localStorage.getItem(REFRESH_KEY);
  } catch {
    return null;
  }
}

export function setTokens(accessToken, refreshToken) {
  localStorage.setItem(ACCESS_KEY, accessToken);
  localStorage.setItem(REFRESH_KEY, refreshToken);
  LEGACY_USER_KEYS.forEach((key) => {
    try {
      localStorage.removeItem(key);
    } catch {
      /* ignore */
    }
  });
}

export function clearTokens() {
  localStorage.removeItem(ACCESS_KEY);
  localStorage.removeItem(REFRESH_KEY);
}

export function hasSession() {
  return Boolean(getAccessToken() && getRefreshToken());
}
