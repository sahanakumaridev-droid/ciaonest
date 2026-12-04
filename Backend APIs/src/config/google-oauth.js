'use strict';

const { getStudentAppUrl } = require('../core/helpers/app-url.helper');
const { BadRequestError } = require('../core/traits/error.traits');

function stripTrailingSlash(url) {
  return (url ?? '').replace(/\/$/, '');
}

/**
 * @returns {{
 *   clientId: string,
 *   clientSecret: string,
 *   callbackUrl: string,
 *   successRedirectUrl: string,
 *   isConfigured: boolean,
 * }}
 */
function getGoogleOAuthConfig() {
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim() ?? '';
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim() ?? '';
  const callbackUrl = stripTrailingSlash(
    process.env.GOOGLE_CALLBACK_URL?.trim()
    ?? `${stripTrailingSlash(process.env.PUBLIC_BASE_URL ?? 'http://localhost:5000')}/api/v1/auth/google/callback`,
  );
  const successRedirectUrl = stripTrailingSlash(
    process.env.GOOGLE_SUCCESS_REDIRECT_URL?.trim()
    ?? `${getStudentAppUrl()}/auth/google/callback`,
  );

  return {
    clientId,
    clientSecret,
    callbackUrl,
    successRedirectUrl,
    isConfigured: Boolean(clientId && clientSecret && callbackUrl),
  };
}

function assertGoogleOAuthConfigured() {
  const config = getGoogleOAuthConfig();
  if (!config.isConfigured) {
    throw new BadRequestError('Google sign-in is not configured on the server');
  }
  return config;
}

module.exports = {
  getGoogleOAuthConfig,
  assertGoogleOAuthConfigured,
};
