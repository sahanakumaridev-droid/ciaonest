'use strict';

const redis = require('../../config/redis');
const logger = require('../../config/logger');

const AT_PREFIX = 'blacklist:at:';
const RT_PREFIX = process.env.REFRESH_TOKEN_BLACKLIST_PREFIX ?? 'blacklist:rt:';

const BlacklistService = {
  /**
   * @param {string} token - Raw JWT
   * @param {Date} expiresAt
   */
  async blacklistAccessToken(token, expiresAt) {
    try {
      const ttl = Math.max(1, Math.ceil((expiresAt.getTime() - Date.now()) / 1000));
      await redis.set(`${AT_PREFIX}${token}`, '1', 'EX', ttl);
    } catch (error) {
      logger.error('BlacklistService.blacklistAccessToken failed', { error: error.message });
      throw error;
    }
  },

  /**
   * @param {string} tokenHash
   * @param {Date} expiresAt
   */
  async blacklistRefreshToken(tokenHash, expiresAt) {
    try {
      const ttl = Math.max(1, Math.ceil((expiresAt.getTime() - Date.now()) / 1000));
      await redis.set(`${RT_PREFIX}${tokenHash}`, '1', 'EX', ttl);
    } catch (error) {
      logger.error('BlacklistService.blacklistRefreshToken failed', { error: error.message });
      throw error;
    }
  },

  /** @param {string} tokenHash */
  async isRefreshTokenBlacklisted(tokenHash) {
    try {
      const val = await redis.get(`${RT_PREFIX}${tokenHash}`);
      return val !== null;
    } catch (error) {
      // Fail open on Redis outage so auth does not flake into 401s.
      logger.error('BlacklistService.isRefreshTokenBlacklisted failed', { error: error.message });
      return false;
    }
  },
};

module.exports = BlacklistService;
