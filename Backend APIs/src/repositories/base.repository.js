'use strict';

const prisma = require('../config/database');
const { DEFAULT_LIMIT, MAX_LIMIT } = require('../core/helpers/pagination.helper');

/**
 * BaseRepository — Prisma data access with numeric PKs and pagination.
 * Extend per model; keep business rules in services.
 */
class BaseRepository {
  /**
   * @param {import('@prisma/client').PrismaClient} [db]
   * @param {string} modelName - Prisma delegate key (camelCase), e.g. 'user', 'property'
   */
  constructor(db, modelName) {
    this.db = db ?? prisma;
    this.model = this.db[modelName];
    this.modelName = modelName;
  }

  /**
   * @param {number} id
   * @param {object} [options]
   */
  async findById(id, options = {}) {
    return this.model.findFirst({
      where: { id, ...(options.where ?? {}) },
      include: options.include,
      select: options.select,
    });
  }

  /**
   * Paginated find — for listing pages.
   * @returns {Promise<{ data: object[], total: number, page: number, limit: number, totalPages: number }>}
   */
  async findPaginated(options = {}) {
    const page = Math.max(1, options.page ?? 1);
    const limit = Math.min(MAX_LIMIT, Math.max(1, options.limit ?? DEFAULT_LIMIT));
    const skip = (page - 1) * limit;
    const where = options.where ?? {};

    const [data, total] = await Promise.all([
      this.model.findMany({
        where,
        include: options.include,
        select: options.select,
        orderBy: options.orderBy ?? { id: 'desc' },
        skip,
        take: limit,
      }),
      this.model.count({ where }),
    ]);

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    };
  }

  /** Unpaginated list — for selects (?paginated=false) */
  async findMany(where = {}, options = {}) {
    return this.model.findMany({
      where,
      include: options.include,
      select: options.select,
      orderBy: options.orderBy ?? { id: 'asc' },
      take: options.take,
    });
  }

  async findOne(where = {}, options = {}) {
    return this.model.findFirst({
      where,
      include: options.include,
      select: options.select,
    });
  }

  async create(data, options = {}) {
    return this.model.create({
      data,
      include: options.include,
      select: options.select,
    });
  }

  async update(id, data, options = {}) {
    return this.model.update({
      where: { id },
      data,
      include: options.include,
      select: options.select,
    });
  }

  async delete(id) {
    return this.model.delete({ where: { id } });
  }

  async count(where = {}) {
    return this.model.count({ where });
  }

  /** Bind repository to a Prisma transaction */
  withTx(tx) {
    return new this.constructor(tx, this.modelName);
  }
}

module.exports = BaseRepository;
