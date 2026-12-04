'use strict';

const AuthService = require('./auth.service');
const GoogleOAuthService = require('./google-oauth.service');
const ResponseTraits = require('../../core/traits/response.traits');
const PasswordResetService = require('./password-reset.service');
const { getGoogleOAuthConfig } = require('../../config/google-oauth');
const { getSafeOAuthRedirectPath } = require('../../core/helpers/oauth-redirect.helper');
const {
  validate,
  loginSchema,
  refreshSchema,
  registerStudentSchema,
  registerLandlordSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  updateMeSchema,
  changePasswordSchema,
} = require('./auth.validator');

const AuthController = {
  /** POST /auth/login */
  async login(req, res, next) {
    try {
      const data = validate(loginSchema, req.body);
      const result = await AuthService.login(data.emailOrPhone, data.password);
      return ResponseTraits.success(
        res,
        {
          accessToken: result.accessToken,
          refreshToken: result.refreshToken,
          user: result.user,
        },
        'Login successful',
      );
    } catch (err) {
      next(err);
    }
  },

  /** POST /auth/refresh */
  async refresh(req, res, next) {
    try {
      const { refreshToken } = validate(refreshSchema, req.body);
      const result = await AuthService.refresh(refreshToken);
      return ResponseTraits.success(
        res,
        {
          accessToken: result.accessToken,
          refreshToken: result.refreshToken,
        },
        'Token refreshed',
      );
    } catch (err) {
      next(err);
    }
  },

  /** POST /auth/logout — requires authenticate */
  async logout(req, res, next) {
    try {
      const { refreshToken } = validate(refreshSchema, req.body);
      const accessToken = req.headers.authorization?.slice(7) ?? null;
      await AuthService.logout(refreshToken, accessToken);
      return ResponseTraits.success(res, null, 'Logged out successfully');
    } catch (err) {
      next(err);
    }
  },

  /** GET /auth/me — requires authenticate */
  async me(req, res, next) {
    try {
      const user = await AuthService.me(req.userId);
      return ResponseTraits.success(res, user);
    } catch (err) {
      next(err);
    }
  },

  /** PATCH /auth/me — requires authenticate */
  async updateMe(req, res, next) {
    try {
      const data = validate(updateMeSchema, req.body);
      const user = await AuthService.updateMe(req.userId, data);
      return ResponseTraits.success(res, user, 'Profile updated');
    } catch (err) {
      next(err);
    }
  },

  /** PATCH /auth/me/password — requires authenticate */
  async changePassword(req, res, next) {
    try {
      const { currentPassword, newPassword } = validate(changePasswordSchema, req.body);
      const data = await AuthService.changePassword(req.userId, currentPassword, newPassword);
      return ResponseTraits.success(res, data, data.message);
    } catch (err) {
      next(err);
    }
  },

  async registerStudent(req, res, next) {
    try {
      const data = validate(registerStudentSchema, req.body);
      const result = await AuthService.registerStudent(data);
      return ResponseTraits.created(
        res,
        {
          accessToken: result.accessToken,
          refreshToken: result.refreshToken,
          user: result.user,
        },
        'Account created',
      );
    } catch (err) {
      next(err);
    }
  },

  /** POST /auth/forgot-password */
  async forgotPassword(req, res, next) {
    try {
      const { email, role } = validate(forgotPasswordSchema, req.body);
      const data = await PasswordResetService.requestReset(email, role);
      return ResponseTraits.success(res, data, data.message);
    } catch (err) {
      next(err);
    }
  },

  /** POST /auth/reset-password */
  async resetPassword(req, res, next) {
    try {
      const { token, password } = validate(resetPasswordSchema, req.body);
      const data = await PasswordResetService.resetPassword(token, password);
      return ResponseTraits.success(res, data, data.message);
    } catch (err) {
      next(err);
    }
  },

  async registerLandlord(req, res, next) {
    try {
      const data = validate(registerLandlordSchema, req.body);
      const result = await AuthService.registerLandlord(data);
      return ResponseTraits.created(res, {
        message: result.message,
        accessToken: result.accessToken,
        refreshToken: result.refreshToken,
        user: result.user,
      }, result.message);
    } catch (err) {
      next(err);
    }
  },

  /** GET /auth/google — start Google OAuth (student) */
  async googleLogin(req, res, next) {
    try {
      if (!getGoogleOAuthConfig().isConfigured) {
        return ResponseTraits.error(res, 503, 'SERVICE_UNAVAILABLE', 'Google sign-in is not configured');
      }
      const redirectUrl = getSafeOAuthRedirectPath(
        req.query.redirect_url ?? req.query.redirect,
      );
      const authUrl = await GoogleOAuthService.buildAuthorizationUrl(redirectUrl);
      return res.redirect(authUrl);
    } catch (err) {
      next(err);
    }
  },

  /** GET /auth/google/callback — Google OAuth callback */
  async googleCallback(req, res, next) {
    try {
      const redirectTo = await GoogleOAuthService.handleCallback(req.query);
      return res.redirect(redirectTo);
    } catch (err) {
      next(err);
    }
  },
};

module.exports = AuthController;
