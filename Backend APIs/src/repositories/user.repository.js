'use strict';

const BaseRepository = require('./base.repository');
const prisma = require('../config/database');
const logger = require('../config/logger');
const {
  looksLikeEmail,
  phoneLookupVariants,
} = require('../core/helpers/phone.helper');

/** Profile includes for auth / me endpoints */
const PROFILE_INCLUDE = {
  studentProfile: {
    include: {
      university: {
        select: { id: true, name: true, shortName: true, slug: true, city: true },
      },
    },
  },
  landlordProfile: true,
};

class UserRepository extends BaseRepository {
  constructor() {
    super(null, 'user');
  }

  /**
   * @param {string} email
   */
  async findByEmail(email) {
    try {
      if (!email) return null;
      return await this.model.findUnique({
        where: { email },
        include: PROFILE_INCLUDE,
      });
    } catch (error) {
      logger.error('UserRepository.findByEmail failed', { email, error: error.message });
      throw error;
    }
  }

  /**
   * Find user by student or landlord profile phone (matches common formats).
   * @param {string} phoneInput
   */
  async findByPhone(phoneInput) {
    try {
      const variants = phoneLookupVariants(phoneInput);
      if (!variants.length) return null;

      const student = await prisma.studentProfile.findFirst({
        where: { phone: { in: variants } },
        select: { userId: true },
      });
      if (student) {
        return this.findByIdWithProfiles(student.userId);
      }

      const landlord = await prisma.landlordProfile.findFirst({
        where: { phone: { in: variants } },
        select: { userId: true },
      });
      if (landlord) {
        return this.findByIdWithProfiles(landlord.userId);
      }

      return null;
    } catch (error) {
      logger.error('UserRepository.findByPhone failed', { phoneInput, error: error.message });
      throw error;
    }
  }

  /**
   * Resolve login identifier as email or phone.
   * @param {string} identifier
   */
  async findByLoginIdentifier(identifier) {
    const trimmed = String(identifier ?? '').trim();
    if (!trimmed) return null;

    if (looksLikeEmail(trimmed)) {
      return this.findByEmail(trimmed.toLowerCase());
    }

    return this.findByPhone(trimmed);
  }

  /**
   * Whether any student/landlord profile already uses this phone.
   * @param {string} phoneInput
   * @param {number|null} [excludeUserId]
   */
  async isPhoneTaken(phoneInput, excludeUserId = null) {
    try {
      const variants = phoneLookupVariants(phoneInput);
      if (!variants.length) return false;

      const exclude = excludeUserId != null ? { userId: { not: excludeUserId } } : {};

      const student = await prisma.studentProfile.findFirst({
        where: { phone: { in: variants }, ...exclude },
        select: { id: true },
      });
      if (student) return true;

      const landlord = await prisma.landlordProfile.findFirst({
        where: { phone: { in: variants }, ...exclude },
        select: { id: true },
      });
      return Boolean(landlord);
    } catch (error) {
      logger.error('UserRepository.isPhoneTaken failed', { phoneInput, error: error.message });
      throw error;
    }
  }

  /**
   * @param {number} id
   */
  async findByIdWithProfiles(id) {
    try {
      return await this.model.findUnique({
        where: { id },
        include: PROFILE_INCLUDE,
      });
    } catch (error) {
      logger.error('UserRepository.findByIdWithProfiles failed', { id, error: error.message });
      throw error;
    }
  }

  /**
   * @param {number} id
   */
  async updateLastLogin(id) {
    try {
      return await this.model.update({
        where: { id },
        data: { lastLoginAt: new Date() },
      });
    } catch (error) {
      logger.error('UserRepository.updateLastLogin failed', { id, error: error.message });
      throw error;
    }
  }

  /**
   * @param {number} id
   * @param {string} passwordHash
   */
  async updatePassword(id, passwordHash) {
    try {
      return await this.model.update({
        where: { id },
        data: { passwordHash },
      });
    } catch (error) {
      logger.error('UserRepository.updatePassword failed', { id, error: error.message });
      throw error;
    }
  }

  /**
   * @param {object} data
   * @param {import('@prisma/client').Prisma.TransactionClient} [tx]
   */
  async create(data, tx = null) {
    try {
      const client = tx ?? prisma;
      return await client.user.create({ data });
    } catch (error) {
      logger.error('UserRepository.create failed', { error: error.message });
      throw error;
    }
  }

  withTx(tx) {
    return new UserRepository(tx);
  }
}

module.exports = new UserRepository();
