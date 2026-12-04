import { getSafeRedirectPath } from "./redirect";

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:5000/api/v1";

/**
 * Redirect browser to backend Google OAuth start URL.
 *
 * @param {string} [returnPath] — in-app path after successful login
 */
export function startGoogleLogin(returnPath) {
  const redirectUrl = getSafeRedirectPath(
    returnPath
    ?? (typeof window !== "undefined"
      ? `${window.location.pathname}${window.location.search}`
      : "/dashboard"),
  );
  const params = new URLSearchParams({ redirect_url: redirectUrl });
  window.location.href = `${API_BASE}/auth/google?${params.toString()}`;
}
