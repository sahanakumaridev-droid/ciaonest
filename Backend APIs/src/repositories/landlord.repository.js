'use strict';

const prisma = require('../config/database');
const BaseRepository = require('./base.repository');
const logger = require('../config/logger');

const LANDLORD_INCLUDE = {
  user: {
    select: {
      id: true,
      email: true,
      status: true,
      emailVerified: true,
      role: true,
      createdAt: true,
    },
  },
  _count: { select: { user: false } },
};

class LandlordRepository extends BaseRepository {
  constructor(db) {
    super(db, 'landlordProfile');
  }

  /** @param {number} userId */
  async findByUserId(userId) {
    try {
      const row = await this.model.findUnique({
        where: { userId },
        include: {
          user: LANDLORD_INCLUDE.user,
        },
      });
      if (!row) return null;
      const propertyCount = await prisma.property.count({ where: { landlordId: userId } });
      return { ...row, _count: { properties: propertyCount } };
    } catch (error) {
      logger.error('LandlordRepository.findByUserId failed', { userId, error: error.message });
      throw error;
    }
  }

  withTx(tx) {
    return new LandlordRepository(tx);
  }
}

module.exports = new LandlordRepository();
