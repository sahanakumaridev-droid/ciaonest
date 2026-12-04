import axios from 'axios';
import ErrorTraits from '../traits/error.traits.js';
import { getAccessToken, getRefreshToken, setTokens } from './auth.storage.js';
import {
  forceSessionEnd,
  getApiErrorMessage,
  isUnauthenticatedError,
} from './sessionEnd.js';

const baseURL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:5000/api/v1';

const PUBLIC_PATHS = [
  '/auth/login',
  '/auth/register/student',
  '/auth/refresh',
  '/auth/forgot-password',
  '/auth/reset-password',
  '/search/parse',
  '/ai/chat',
  '/ai/recommendations',
];

const REFRESH_LOCK_KEY = 'cn_student_refresh_lock';
const REFRESH_LOCK_TTL_MS = 12_000;

function isPublicPath(url) {
  if (!url) return false;
  return PUBLIC_PATHS.some((path) => url.includes(path));
}

export const apiClient = axios.create({
  baseURL,
  timeout: 30000,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

let isRefreshing = false;
/** @type {Array<{ resolve: (token: string) => void, reject: (err: unknown) => void }>} */
let refreshQueue = [];

function flushRefreshQueue(error, token = null) {
  refreshQueue.forEach(({ resolve, reject }) => {
    if (error) reject(error);
    else resolve(token ?? '');
  });
  refreshQueue = [];
}

function rejectWithSessionEnd(error) {
  forceSessionEnd(error, { redirectTo: '/login' });
  return Promise.reject(ErrorTraits.fromAxios(error));
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function readCrossTabLock() {
  try {
    const raw = localStorage.getItem(REFRESH_LOCK_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.until || parsed.until < Date.now()) {
      localStorage.removeItem(REFRESH_LOCK_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function acquireCrossTabLock() {
  try {
    const existing = readCrossTabLock();
    if (existing) return false;
    const owner = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    localStorage.setItem(
      REFRESH_LOCK_KEY,
      JSON.stringify({ owner, until: Date.now() + REFRESH_LOCK_TTL_MS }),
    );
    const confirmed = readCrossTabLock();
    return confirmed?.owner === owner;
  } catch {
    return true;
  }
}

function releaseCrossTabLock() {
  try {
    localStorage.removeItem(REFRESH_LOCK_KEY);
  } catch {
    /* ignore */
  }
}

async function waitForCrossTabRefresh(maxWaitMs = 10_000) {
  const started = Date.now();
  while (Date.now() - started < maxWaitMs) {
    const lock = readCrossTabLock();
    if (!lock) {
      const token = getAccessToken();
      if (token) return token;
      return null;
    }
    await sleep(150);
  }
  return getAccessToken();
}

async function postRefresh(refreshToken) {
  const { data } = await axios.post(
    `${baseURL}/auth/refresh`,
    { refreshToken },
    { headers: { Accept: 'application/json', 'Content-Type': 'application/json' } },
  );

  if (!data?.success || !data?.data?.accessToken) {
    throw ErrorTraits.fromAxios({ response: { status: 401, data } });
  }

  const { accessToken, refreshToken: newRefresh } = data.data;
  setTokens(accessToken, newRefresh ?? refreshToken);
  return accessToken;
}

/**
 * Refresh with in-tab queue + cross-tab lock so parallel tabs don't
 * rotate the same refresh token and wipe each other's session.
 */
async function refreshAccessToken() {
  const lockedByOther = readCrossTabLock();
  if (lockedByOther) {
    const fromOtherTab = await waitForCrossTabRefresh();
    if (fromOtherTab) return fromOtherTab;
  }

  const gotLock = acquireCrossTabLock();
  if (!gotLock) {
    const fromOtherTab = await waitForCrossTabRefresh();
    if (fromOtherTab) return fromOtherTab;
  }

  try {
    // Re-read after waiting — another tab may have already rotated.
    let refreshToken = getRefreshToken();
    if (!refreshToken) {
      throw ErrorTraits.fromAxios({
        response: { status: 401, data: { success: false, error: { message: 'No refresh token' } } },
      });
    }

    try {
      return await postRefresh(refreshToken);
    } catch (firstError) {
      // Another tab may have rotated successfully while we were in flight.
      const maybeNewAccess = getAccessToken();
      const maybeNewRefresh = getRefreshToken();
      if (maybeNewRefresh && maybeNewRefresh !== refreshToken && maybeNewAccess) {
        return maybeNewAccess;
      }
      if (maybeNewRefresh && maybeNewRefresh !== refreshToken) {
        return postRefresh(maybeNewRefresh);
      }
      throw firstError;
    }
  } finally {
    releaseCrossTabLock();
  }
}

async function runRefreshWithOptionalWebLock() {
  if (typeof navigator !== 'undefined' && navigator.locks?.request) {
    return navigator.locks.request('cn-student-auth-refresh', () => refreshAccessToken());
  }
  return refreshAccessToken();
}

apiClient.interceptors.request.use(
  (config) => {
    if (!isPublicPath(config.url ?? '')) {
      const token = getAccessToken();
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(ErrorTraits.fromAxios(error)),
);

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;

    // Rate-limit (plain 429): show message only — do not logout unless it looks like auth
    if (status === 429 && !isUnauthenticatedError(error)) {
      const { toast } = await import('sonner');
      toast.error(getApiErrorMessage(error, 'Too many requests. Please try again shortly.'));
      return Promise.reject(ErrorTraits.fromAxios(error));
    }

    if (!originalRequest || isPublicPath(originalRequest.url ?? '')) {
      return Promise.reject(ErrorTraits.fromAxios(error));
    }

    if (isUnauthenticatedError(error) && status !== 401) {
      return rejectWithSessionEnd(error);
    }

    if (status !== 401) {
      return Promise.reject(ErrorTraits.fromAxios(error));
    }

    if (originalRequest._retry) {
      return rejectWithSessionEnd(error);
    }

    const refreshToken = getRefreshToken();
    if (!refreshToken) {
      return rejectWithSessionEnd(error);
    }

    if (isRefreshing) {
      try {
        const newToken = await new Promise((resolve, reject) => {
          refreshQueue.push({ resolve, reject });
        });
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        originalRequest._retry = true;
        return apiClient(originalRequest);
      } catch (queueError) {
        return Promise.reject(ErrorTraits.normalize(queueError));
      }
    }

    originalRequest._retry = true;
    isRefreshing = true;

    try {
      const accessToken = await runRefreshWithOptionalWebLock();
      flushRefreshQueue(null, accessToken);
      originalRequest.headers.Authorization = `Bearer ${accessToken}`;
      return apiClient(originalRequest);
    } catch (refreshError) {
      // Final recovery: tokens may already be updated by another tab.
      const recovered = getAccessToken();
      if (recovered) {
        flushRefreshQueue(null, recovered);
        originalRequest.headers.Authorization = `Bearer ${recovered}`;
        return apiClient(originalRequest);
      }
      flushRefreshQueue(refreshError);
      return rejectWithSessionEnd(refreshError);
    } finally {
      isRefreshing = false;
    }
  },
);

export default apiClient;
