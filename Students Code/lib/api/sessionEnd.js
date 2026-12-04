import { toast } from 'sonner';
import { clearTokens } from './auth.storage.js';

export const AUTH_SESSION_ENDED_EVENT = 'auth:session-ended';

let sessionEndNotified = false;

/**
 * Extract a user-facing message from an axios/API error body.
 * @param {unknown} error
 * @param {string} [fallback]
 */
export function getApiErrorMessage(error, fallback = 'Your session has expired. Please sign in again.') {
  const body = error && typeof error === 'object' && 'response' in error
    ? error.response?.data
    : null;
  if (body && typeof body === 'object') {
    if (body.error?.message) return String(body.error.message);
    if (body.message) return String(body.message);
  }
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

/**
 * Unauthenticated / expired session responses (incl. mistaken "429 unauthenticated").
 * @param {unknown} error
 */
export function isUnauthenticatedError(error) {
  const status = error && typeof error === 'object' && 'response' in error
    ? error.response?.status
    : null;
  const body = error && typeof error === 'object' && 'response' in error
    ? error.response?.data
    : null;
  const code = body?.error?.code ? String(body.error.code) : '';
  const message = String(body?.error?.message || body?.message || '');

  if (status === 401 || code === 'UNAUTHORIZED') return true;

  // Some clients report auth failures as 429 — only treat as auth if message matches
  if (
    status === 429
    && /unauth|expired token|invalid or expired|authentication required|please sign in/i.test(
      `${code} ${message}`,
    )
  ) {
    return true;
  }

  return false;
}

/**
 * Clear tokens, toast the API message once, and notify AuthContext to log out.
 * @param {unknown} error
 * @param {{ redirectTo?: string }} [opts]
 */
export function forceSessionEnd(error, opts = {}) {
  const message = getApiErrorMessage(error);
  clearTokens();

  if (typeof window === 'undefined') return message;

  if (!sessionEndNotified) {
    sessionEndNotified = true;
    toast.error(message);
    window.dispatchEvent(
      new CustomEvent(AUTH_SESSION_ENDED_EVENT, {
        detail: { message, redirectTo: opts.redirectTo ?? null },
      }),
    );
    setTimeout(() => {
      sessionEndNotified = false;
    }, 2500);
  }

  return message;
}

export default {
  AUTH_SESSION_ENDED_EVENT,
  getApiErrorMessage,
  isUnauthenticatedError,
  forceSessionEnd,
};
