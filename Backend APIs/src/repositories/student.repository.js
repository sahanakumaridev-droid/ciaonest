'use strict';

const prisma = require('../config/database');
const BaseRepository = require('./base.repository');
const logger = require('../config/logger');

const STUDENT_INCLUDE = {
  university: {
    select: { id: true, name: true, shortName: true, slug: true, city: true },
  },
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
};

class StudentRepository extends BaseRepository {
  constructor(db) {
    super(db, 'studentProfile');
  }

  /** @param {number} userId */
  async findByUserId(userId) {
    try {
      return this.model.findUnique({
        where: { userId },
        include: STUDENT_INCLUDE,
      });
    } catch (error) {
      logger.error('StudentRepository.findByUserId failed', { userId, error: error.message });
      throw error;
    }
  }

  /** @param {number} userId */
  async findByUserIdOrFail(userId) {
    const row = await this.findByUserId(userId);
    return row;
  }

  withTx(tx) {
    return new StudentRepository(tx);
  }
}

module.exports = new StudentRepository();
module.exports.STUDENT_INCLUDE = STUDENT_INCLUDE;
