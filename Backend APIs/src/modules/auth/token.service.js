'use strict';

const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const prisma = require('../../config/database');
const redis = require('../../config/redis');
const logger = require('../../config/logger');
const { parseDurationMs } = require('../../core/utils/duration');
const BlacklistService = require('./blacklist.service');

const REFRESH_TTL_MS = parseDurationMs(process.env.JWT_REFRESH_EXPIRES_IN ?? '30d');
const REFRESH_REUSE_GRACE_SEC = 30;
const REFRESH_REUSE_PREFIX = 'refresh:reuse:';

/**
 * @param {object} user
 */
function buildAccessPayload(user) {
  return {
    id: user.id,
    email: user.email ?? null,
    role: user.role,
  };
}

const TokenService = {
  /** @param {object} user */
  signAccessToken(user) {
    return jwt.sign(
      buildAccessPayload(user),
      process.env.JWT_ACCESS_SECRET,
      { expiresIn: process.env.JWT_ACCESS_EXPIRES_IN ?? '30d' },
    );
  },

  /**
   * @param {number} userId
   * @param {import('@prisma/client').Prisma.TransactionClient} [tx]
   */
  async createRefreshToken(userId, tx = null) {
    try {
      const client = tx ?? prisma;
      const rawToken = crypto.randomBytes(48).toString('base64url');
      const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
      const expiresAt = new Date(Date.now() + REFRESH_TTL_MS);

      await client.refreshToken.create({
        data: { userId, tokenHash, expiresAt },
      });

      return { rawToken, tokenHash, expiresAt };
    } catch (error) {
      logger.error('TokenService.createRefreshToken failed', { userId, error: error.message });
      throw error;
    }
  },

  /** Lookup by hash only (logout path). */
  async findRefreshTokenRow(rawToken) {
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
    return prisma.refreshToken.findFirst({ where: { tokenHash } });
  },

  /** @param {string} rawToken */
  async findRefreshToken(rawToken) {
    try {
      const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');

      if (await BlacklistService.isRefreshTokenBlacklisted(tokenHash)) {
        return null;
      }

      return await prisma.refreshToken.findFirst({
        where: { tokenHash },
        include: {
          user: {
            include: {
              studentProfile: true,
              landlordProfile: true,
            },
          },
        },
      });
    } catch (error) {
      logger.error('TokenService.findRefreshToken failed', { error: error.message });
      throw error;
    }
  },

  /**
   * Rotate refresh token: revoke old row, issue new one.
   * Stores a short reuse-grace mapping so parallel tabs that still hold
   * the old refresh token can recover the new one instead of logging out.
   * @param {object} oldRow
   */
  async rotateRefreshToken(oldRow) {
    try {
      const next = await this.createRefreshToken(oldRow.userId);
      await prisma.refreshToken.update({
        where: { id: oldRow.id },
        data: { revokedAt: new Date() },
      });
      await BlacklistService.blacklistRefreshToken(oldRow.tokenHash, oldRow.expiresAt);
      try {
        await redis.set(
          `${REFRESH_REUSE_PREFIX}${oldRow.tokenHash}`,
          next.rawToken,
          'EX',
          REFRESH_REUSE_GRACE_SEC,
        );
      } catch (redisErr) {
        logger.warn('TokenService.rotateRefreshToken grace cache failed', {
          error: redisErr.message,
        });
      }
      return next;
    } catch (error) {
      logger.error('TokenService.rotateRefreshToken failed', { error: error.message });
      throw error;
    }
  },

  /**
   * If an old refresh token was just rotated (multi-tab race), return the
   * replacement raw refresh token from the short-lived grace cache.
   * @param {string} rawToken
   * @returns {Promise<string|null>}
   */
  async findReuseGraceRefreshToken(rawToken) {
    try {
      const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
      const reused = await redis.get(`${REFRESH_REUSE_PREFIX}${tokenHash}`);
      return reused || null;
    } catch (error) {
      logger.warn('TokenService.findReuseGraceRefreshToken failed', { error: error.message });
      return null;
    }
  },

  /** @param {object} row */
  async revokeRefreshToken(row) {
    try {
      await prisma.refreshToken.update({
        where: { id: row.id },
        data: { revokedAt: new Date() },
      });
      await BlacklistService.blacklistRefreshToken(row.tokenHash, row.expiresAt);
    } catch (error) {
      logger.error('TokenService.revokeRefreshToken failed', { error: error.message });
      throw error;
    }
  },
};

module.exports = TokenService;
