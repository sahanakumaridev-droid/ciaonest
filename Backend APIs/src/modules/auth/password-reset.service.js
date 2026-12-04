'use strict';

const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const redis = require('../../config/redis');
const userRepo = require('../../repositories/user.repository');
const logger = require('../../config/logger');
const { UnauthorizedError } = require('../../core/traits/error.traits');
const { buildPasswordResetUrl } = require('../../core/helpers/password-reset-url.helper');
const { enqueuePasswordResetEmail } = require('../../core/helpers/email-queue.helper');

const PREFIX = 'pwdreset:';
const TTL_SEC = parseInt(process.env.PASSWORD_RESET_TTL_SEC ?? '3600', 10);
const BCRYPT_ROUNDS = parseInt(process.env.BCRYPT_ROUNDS ?? '12', 10);

const PasswordResetService = {
  /**
   * Request a password reset link (always returns generic success).
   * @param {string} email
   * @param {'LANDLORD'|'STUDENT'|'ADMIN'|undefined} [role]
   */
  async requestReset(email, role) {
    const normalized = email.trim().toLowerCase();
    const user = await userRepo.findByEmail(normalized);

    let devPayload = null;

    if (user && user.status === 'ACTIVE' && (!role || user.role === role)) {
      const token = crypto.randomBytes(32).toString('hex');
      await redis.set(`${PREFIX}${token}`, String(user.id), 'EX', TTL_SEC);

      const resetUrl = buildPasswordResetUrl(token, role, user.role);

      logger.info('Password reset requested', { userId: user.id, email: normalized, role: user.role });

      try {
        await enqueuePasswordResetEmail({
          to: normalized,
          resetUrl,
          role: role ?? user.role,
        });
      } catch (err) {
        logger.error('Failed to queue password reset email', { error: err.message, userId: user.id });
      }

      if (
        process.env.NODE_ENV !== 'production'
        && process.env.PASSWORD_RESET_EXPOSE_TOKEN === 'true'
      ) {
        devPayload = { resetUrl, expiresInSec: TTL_SEC };
      }
    }

    return {
      message: 'If an account exists for this email, reset instructions have been sent.',
      ...(devPayload ? { dev: devPayload } : {}),
    };
  },

  /**
   * Set new password using a one-time token.
   * @param {string} token
   * @param {string} password
   */
  async resetPassword(token, password) {
    const key = `${PREFIX}${token}`;
    const userIdRaw = await redis.get(key);
    if (!userIdRaw) {
      throw new UnauthorizedError('Invalid or expired reset link. Request a new one.');
    }

    const userId = parseInt(userIdRaw, 10);
    const user = await userRepo.findById(userId);
    if (!user || user.status !== 'ACTIVE') {
      await redis.del(key);
      throw new UnauthorizedError('Invalid or expired reset link. Request a new one.');
    }

    const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
    await userRepo.updatePassword(userId, passwordHash);
    await redis.del(key);

    return { message: 'Password updated. You can sign in with your new password.' };
  },
};

module.exports = PasswordResetService;
