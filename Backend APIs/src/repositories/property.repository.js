'use strict';

const prisma = require('../config/database');
const BaseRepository = require('./base.repository');
const logger = require('../config/logger');
const { parsePendingReports } = require('../core/helpers/property-reports.helper');

/** Standard includes for property detail/list */
const PROPERTY_INCLUDE = {
  landlord: {
    select: {
      id: true,
      email: true,
      landlordProfile: {
        select: {
          fullName: true,
          phone: true,
          verificationStatus: true,
          businessName: true,
        },
      },
    },
  },
  university: {
    select: { id: true, name: true, shortName: true, slug: true, city: true },
  },
  universities: {
    include: {
      university: {
        select: { id: true, name: true, shortName: true, slug: true, city: true },
      },
    },
  },
  amenities: true,
  media: { orderBy: [{ type: 'asc' }, { sortOrder: 'asc' }] },
};

class PropertyRepository extends BaseRepository {
  constructor(db) {
    super(db, 'property');
  }

  /**
   * @param {object} [options]
   */
  async findByIdDetailed(id, options = {}) {
    try {
      return this.model.findFirst({
        where: { id, ...(options.where ?? {}) },
        include: options.include ?? PROPERTY_INCLUDE,
      });
    } catch (error) {
      logger.error('PropertyRepository.findByIdDetailed failed', { id, error: error.message });
      throw error;
    }
  }

  /** @param {string} slug */
  async findBySlug(slug, options = {}) {
    try {
      return this.model.findFirst({
        where: { slug, ...(options.where ?? {}) },
        include: options.include ?? PROPERTY_INCLUDE,
      });
    } catch (error) {
      logger.error('PropertyRepository.findBySlug failed', { slug, error: error.message });
      throw error;
    }
  }

  /** @param {string} slug */
  async slugExists(slug, excludeId = null) {
    const row = await this.model.findFirst({
      where: {
        slug,
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
      select: { id: true },
    });
    return !!row;
  }

  /**
   * Replace amenities for a property inside a transaction.
   * @param {number} propertyId
   * @param {string[]} amenities - Amenity enum values
   * @param {import('@prisma/client').Prisma.TransactionClient} tx
   */
  async setAmenities(propertyId, amenities, tx) {
    const client = tx ?? prisma;
    await client.propertyAmenity.deleteMany({ where: { propertyId } });
    if (amenities?.length) {
      await client.propertyAmenity.createMany({
        data: amenities.map((amenity) => ({ propertyId, amenity })),
      });
    }
  }

  /**
   * Replace nearby universities for a property inside a transaction.
   * @param {number} propertyId
   * @param {number[]} universityIds
   * @param {import('@prisma/client').Prisma.TransactionClient} [tx]
   */
  async setUniversities(propertyId, universityIds, tx) {
    const client = tx ?? prisma;
    const ids = [...new Set(
      (universityIds ?? [])
        .map((id) => Number(id))
        .filter((id) => Number.isInteger(id) && id > 0),
    )];

    await client.propertyUniversity.deleteMany({ where: { propertyId } });
    if (!ids.length) return;

    await client.propertyUniversity.createMany({
      data: ids.map((universityId) => ({ propertyId, universityId })),
      skipDuplicates: true,
    });
  }

  /**
   * Read report columns directly (safe when Prisma client lags schema migrations).
   * @param {number} id
   */
  async getReportFields(id) {
    const rows = await prisma.$queryRaw`
      SELECT reportCount, pendingReports, status, rejectionReason
      FROM properties
      WHERE id = ${id}
      LIMIT 1
    `;
    const row = rows[0];
    if (!row) return null;

    let pendingRaw = row.pendingReports;
    if (typeof pendingRaw === 'string') {
      try {
        pendingRaw = JSON.parse(pendingRaw);
      } catch {
        pendingRaw = [];
      }
    }

    return {
      reportCount: Number(row.reportCount ?? 0),
      pendingReports: parsePendingReports(pendingRaw),
      status: row.status,
      rejectionReason: row.rejectionReason,
    };
  }

  /**
   * Update report-related columns without relying on generated Prisma field types.
   * @param {number} id
   * @param {{
   *   status?: string,
   *   rejectionReason?: string | null,
   *   reportCount?: number,
   *   pendingReports?: object[],
   * }} data
   */
  async updateReportState(id, data) {
    const sets = [];
    const args = [];

    if (data.status !== undefined) {
      sets.push('status = ?');
      args.push(data.status);
    }
    if (data.rejectionReason !== undefined) {
      sets.push('rejectionReason = ?');
      args.push(data.rejectionReason);
    }
    if (data.reportCount !== undefined) {
      sets.push('reportCount = ?');
      args.push(data.reportCount);
    }
    if (data.pendingReports !== undefined) {
      sets.push('pendingReports = ?');
      args.push(JSON.stringify(data.pendingReports));
    }

    if (!sets.length) return;

    args.push(id);
    await prisma.$executeRawUnsafe(
      `UPDATE properties SET ${sets.join(', ')} WHERE id = ?`,
      ...args,
    );
  }

  /** @param {object} property */
  async attachReportFields(property) {
    if (!property?.id) return property;
    const fields = await this.getReportFields(property.id);
    if (!fields) return property;
    return { ...property, ...fields };
  }

  withTx(tx) {
    return new PropertyRepository(tx);
  }
}

module.exports = new PropertyRepository();
module.exports.PROPERTY_INCLUDE = PROPERTY_INCLUDE;
