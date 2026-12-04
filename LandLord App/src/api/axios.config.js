/**
 * Shared Axios client for the landlord portal.
 * - Attaches Bearer token on each request
 * - On 401: attempts one token refresh, then retries the original request
 * - On unauthenticated / expired session: toast message + force logout
 */

import axios from 'axios';
import ErrorTraits from '../lib/traits/error.traits.js';
import { getAccessToken, getRefreshToken, setTokens } from './auth.storage.js';
import {
  forceSessionEnd,
  getApiErrorMessage,
  isUnauthenticatedError,
} from './sessionEnd.js';
import { apiBaseUrl } from '../lib/publicEnv.js';

const baseURL = apiBaseUrl();

/** Paths that must not send Authorization or trigger refresh. */
const PUBLIC_PATHS = ['/auth/login', '/auth/register/landlord', '/auth/refresh'];

/** @param {string} url */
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

/** Single-flight refresh state */
let isRefreshing = false;
/** @type {Array<{ resolve: (token: string) => void, reject: (err: unknown) => void }>} */
let refreshQueue = [];

/**
 * @param {unknown} error
 * @param {string|null} token
 */
function flushRefreshQueue(error, token = null) {
  refreshQueue.forEach(({ resolve, reject }) => {
    if (error) reject(error);
    else resolve(token ?? '');
  });
  refreshQueue = [];
}

function rejectWithSessionEnd(error) {
  forceSessionEnd(error, { redirectTo: '/signin' });
  return Promise.reject(ErrorTraits.fromAxios(error));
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

      flushRefreshQueue(null, accessToken);
      originalRequest.headers.Authorization = `Bearer ${accessToken}`;
      return apiClient(originalRequest);
    } catch (refreshError) {
      flushRefreshQueue(refreshError);
      return rejectWithSessionEnd(refreshError);
    } finally {
      isRefreshing = false;
    }
  },
);

export default apiClient;
