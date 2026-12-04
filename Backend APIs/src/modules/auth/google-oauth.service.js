'use strict';

const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const redis = require('../../config/redis');
const prisma = require('../../config/database');
const userRepo = require('../../repositories/user.repository');
const TokenService = require('./token.service');
const { serializeUser } = require('../../core/utils/user.serializer');
const { generateUniqueReferralCode } = require('../../core/utils/referral-code.helper');
const { assertGoogleOAuthConfigured } = require('../../config/google-oauth');
const { getStudentAppUrl } = require('../../core/helpers/app-url.helper');
const { enqueueWelcomeStudentEmail } = require('../../core/helpers/email-queue.helper');
const logger = require('../../config/logger');
const {
  ForbiddenError,
  UnauthorizedError,
} = require('../../core/traits/error.traits');
const { getSafeOAuthRedirectPath } = require('../../core/helpers/oauth-redirect.helper');

const STATE_PREFIX = 'google_oauth:';
const STATE_TTL_SEC = 600;
const BCRYPT_ROUNDS = parseInt(process.env.BCRYPT_ROUNDS ?? '12', 10);
const GOOGLE_AUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth';
const GOOGLE_TOKEN_URL = 'https://oauth2.googleapis.com/token';
const GOOGLE_USERINFO_URL = 'https://www.googleapis.com/oauth2/v3/userinfo';
const SCOPES = ['openid', 'email', 'profile'].join(' ');

function stripTrailingSlash(url) {
  return (url ?? '').replace(/\/$/, '');
}

function buildErrorRedirect(successRedirectUrl, message) {
  const params = new URLSearchParams({ error: message });
  return `${successRedirectUrl}?${params.toString()}`;
}

function buildSuccessRedirect(successRedirectUrl, tokens, redirectUrl) {
  const hash = new URLSearchParams({
    access_token: tokens.accessToken,
    refresh_token: tokens.refreshToken,
    redirect_url: redirectUrl,
  });
  return `${successRedirectUrl}#${hash.toString()}`;
}

const GoogleOAuthService = {
  /**
   * @param {string} [redirectUrl]
   * @returns {Promise<string>} Google authorization URL
   */
  async buildAuthorizationUrl(redirectUrl = '/dashboard') {
    const { clientId, callbackUrl } = assertGoogleOAuthConfigured();
    const state = crypto.randomBytes(24).toString('hex');
    const safeRedirect = getSafeOAuthRedirectPath(redirectUrl);

    await redis.set(
      `${STATE_PREFIX}${state}`,
      JSON.stringify({ redirectUrl: safeRedirect }),
      'EX',
      STATE_TTL_SEC,
    );

    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: callbackUrl,
      response_type: 'code',
      scope: SCOPES,
      state,
      access_type: 'online',
      prompt: 'select_account',
    });

    return `${GOOGLE_AUTH_URL}?${params.toString()}`;
  },

  /**
   * @param {{ code?: string, state?: string, error?: string }} query
   * @returns {Promise<string>} redirect URL for student app
   */
  async handleCallback(query) {
    const { successRedirectUrl } = assertGoogleOAuthConfigured();

    if (query.error) {
      const message = query.error === 'access_denied'
        ? 'Google sign-in was cancelled'
        : 'Google sign-in failed';
      return buildErrorRedirect(successRedirectUrl, message);
    }

    const { code, state } = query;
    if (!code || !state) {
      return buildErrorRedirect(successRedirectUrl, 'Invalid Google sign-in response');
    }

    const stateKey = `${STATE_PREFIX}${state}`;
    const stateRaw = await redis.get(stateKey);
    await redis.del(stateKey);

    if (!stateRaw) {
      return buildErrorRedirect(successRedirectUrl, 'Google sign-in session expired. Please try again.');
    }

    let redirectUrl = '/dashboard';
    try {
      const parsed = JSON.parse(stateRaw);
      redirectUrl = getSafeOAuthRedirectPath(parsed.redirectUrl);
    } catch {
      redirectUrl = '/dashboard';
    }

    try {
      const profile = await this.exchangeCodeForProfile(code);
      const session = await this.loginOrRegisterStudent(profile);
      return buildSuccessRedirect(successRedirectUrl, session, redirectUrl);
    } catch (error) {
      logger.error('GoogleOAuthService.handleCallback failed', { error: error.message });
      const message = error instanceof ForbiddenError || error instanceof UnauthorizedError
        ? error.message
        : 'Google sign-in failed. Please try again.';
      return buildErrorRedirect(successRedirectUrl, message);
    }
  },

  /**
   * @param {string} code
   */
  async exchangeCodeForProfile(code) {
    const { clientId, clientSecret, callbackUrl } = assertGoogleOAuthConfigured();

    const tokenRes = await fetch(GOOGLE_TOKEN_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: callbackUrl,
        grant_type: 'authorization_code',
      }),
    });

    const tokenData = await tokenRes.json().catch(() => ({}));
    if (!tokenRes.ok || !tokenData.access_token) {
      logger.warn('Google token exchange failed', { status: tokenRes.status, error: tokenData.error });
      throw new UnauthorizedError('Could not verify Google sign-in');
    }

    const profileRes = await fetch(GOOGLE_USERINFO_URL, {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });

    const profile = await profileRes.json().catch(() => ({}));
    if (!profileRes.ok || !profile.email) {
      logger.warn('Google userinfo failed', { status: profileRes.status });
      throw new UnauthorizedError('Could not load Google profile');
    }

    if (profile.email_verified === false) {
      throw new UnauthorizedError('Your Google email is not verified');
    }

    return {
      email: String(profile.email).trim().toLowerCase(),
      fullName: String(profile.name ?? profile.given_name ?? profile.email).trim(),
      avatarUrl: profile.picture ? String(profile.picture).trim() : null,
    };
  },

  /**
   * @param {{ email: string, fullName: string, avatarUrl: string|null }} profile
   */
  async loginOrRegisterStudent(profile) {
    const existing = await userRepo.findByEmail(profile.email);

    if (existing) {
      if (existing.role !== 'STUDENT') {
        throw new ForbiddenError('This email is registered for a different account type. Use email and password instead.');
      }
      if (existing.status !== 'ACTIVE') {
        throw new ForbiddenError('Your student account is not active. Contact support.');
      }

      const updates = {};
      if (!existing.emailVerified) updates.emailVerified = true;

      let user = existing;
      if (Object.keys(updates).length > 0) {
        user = await prisma.user.update({
          where: { id: existing.id },
          data: updates,
          include: {
            studentProfile: {
              include: {
                university: {
                  select: { id: true, name: true, shortName: true, slug: true, city: true },
                },
              },
            },
            landlordProfile: true,
          },
        });
      }

      if (profile.avatarUrl && user.studentProfile && !user.studentProfile.avatarUrl) {
        await prisma.studentProfile.update({
          where: { userId: user.id },
          data: { avatarUrl: profile.avatarUrl },
        });
        user = await userRepo.findByIdWithProfiles(user.id);
      }

      const accessToken = TokenService.signAccessToken(user);
      const { rawToken: refreshToken } = await TokenService.createRefreshToken(user.id);

      userRepo.updateLastLogin(user.id).catch((err) => {
        logger.warn('updateLastLogin failed', { userId: user.id, error: err.message });
      });

      return { accessToken, refreshToken, user: serializeUser(user) };
    }

    const passwordHash = await bcrypt.hash(crypto.randomBytes(32).toString('hex'), BCRYPT_ROUNDS);
    const referralCode = await generateUniqueReferralCode();

    const user = await prisma.$transaction(async (tx) => {
      const created = await tx.user.create({
        data: {
          email: profile.email,
          passwordHash,
          role: 'STUDENT',
          status: 'ACTIVE',
          emailVerified: true,
        },
      });

      await tx.studentProfile.create({
        data: {
          userId: created.id,
          fullName: profile.fullName,
          avatarUrl: profile.avatarUrl,
          referralCode,
        },
      });

      return tx.user.findUnique({
        where: { id: created.id },
        include: {
          studentProfile: {
            include: {
              university: {
                select: { id: true, name: true, shortName: true, slug: true, city: true },
              },
            },
          },
          landlordProfile: true,
        },
      });
    });

    enqueueWelcomeStudentEmail({
      to: user.email,
      fullName: profile.fullName,
      loginUrl: getStudentAppUrl(),
    }).catch((err) => {
      logger.error('Failed to queue welcome student email', { error: err.message, userId: user.id });
    });

    const accessToken = TokenService.signAccessToken(user);
    const { rawToken: refreshToken } = await TokenService.createRefreshToken(user.id);

    userRepo.updateLastLogin(user.id).catch((err) => {
      logger.warn('updateLastLogin failed', { userId: user.id, error: err.message });
    });

    return { accessToken, refreshToken, user: serializeUser(user) };
  },
};

module.exports = GoogleOAuthService;
