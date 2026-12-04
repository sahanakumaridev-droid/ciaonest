'use strict';

const prisma = require('../../config/database');
const leadRepo = require('../../repositories/lead.repository');
const { LEAD_INCLUDE } = require('../../repositories/lead.repository');
const { serializeLead } = require('../../core/utils/lead.serializer');
const { buildPaginationMeta } = require('../../core/helpers/pagination.helper');
const {
  requireActiveProperty,
  assertLeadAccess,
} = require('../../core/helpers/property-access.helper');
const logger = require('../../config/logger');
const { NotFoundError, BadRequestError } = require('../../core/traits/error.traits');

function leadDto(lead, auth) {
  return serializeLead(lead, { includeContact: auth?.userRole === 'ADMIN' });
}

const LeadsService = {
  /**
   * Track a property engagement lead (public or authenticated student).
   * @param {{ userId?: number, userRole?: string }} auth
   * @param {object} data
   */
  async track(auth, data) {
    try {
      const property = await requireActiveProperty(data.propertyId);

      let studentId = null;
      if (auth.userId && auth.userRole === 'STUDENT') {
        studentId = auth.userId;
      }

      if (['WHATSAPP', 'PHONE'].includes(data.channel) && !studentId) {
        if (!data.guestPhone?.trim()) {
          throw new BadRequestError('guestPhone is required for guest contact leads');
        }
      }

      const lead = await prisma.$transaction(async (tx) => {
        const created = await tx.propertyLead.create({
          data: {
            propertyId: data.propertyId,
            studentId,
            channel: data.channel,
            status: 'NEW',
            guestName: studentId ? null : (data.guestName?.trim() ?? null),
            guestPhone: studentId ? null : (data.guestPhone?.trim() ?? null),
          },
          include: LEAD_INCLUDE,
        });

        await tx.property.update({
          where: { id: property.id },
          data: { leadCount: { increment: 1 } },
        });

        return created;
      });

      return leadDto(lead, auth);
    } catch (error) {
      logger.error('LeadsService.track failed', { error: error.message });
      throw error;
    }
  },

  /**
   * @param {{ userId: number, userRole: string }} auth
   * @param {object} filters
   */
  async list(auth, filters) {
    try {
      const paginated = filters.paginated !== 'false';
      const where = {};

      if (auth.userRole === 'LANDLORD') {
        where.property = { landlordId: auth.userId };
      }

      if (filters.status) where.status = filters.status;
      if (filters.channel) where.channel = filters.channel;
      if (filters.propertyId) where.propertyId = filters.propertyId;
      if (filters.studentId) where.studentId = filters.studentId;

      const orderBy = { createdAt: filters.sortOrder === 'asc' ? 'asc' : 'desc' };

      if (!paginated) {
        const rows = await prisma.propertyLead.findMany({
          where,
          orderBy,
          include: LEAD_INCLUDE,
        });
        return { items: rows.map((row) => leadDto(row, auth)), paginated: false };
      }

      const page = filters.page ?? 1;
      const limit = filters.limit ?? 50;
      const skip = (page - 1) * limit;

      const [total, rows] = await Promise.all([
        prisma.propertyLead.count({ where }),
        prisma.propertyLead.findMany({
          where,
          orderBy,
          skip,
          take: limit,
          include: LEAD_INCLUDE,
        }),
      ]);

      return {
        items: rows.map((row) => leadDto(row, auth)),
        paginated: true,
        ...buildPaginationMeta(total, page, limit),
      };
    } catch (error) {
      logger.error('LeadsService.list failed', { error: error.message });
      throw error;
    }
  },

  /** @param {{ userId: number, userRole: string }} auth @param {number} id */
  async getById(auth, id) {
    try {
      const lead = await leadRepo.findDetailed(id);
      if (!lead) throw new NotFoundError('Lead', id);
      assertLeadAccess(lead, auth);
      return leadDto(lead, auth);
    } catch (error) {
      logger.error('LeadsService.getById failed', { id, error: error.message });
      throw error;
    }
  },

  /** @param {{ userId: number, userRole: string }} auth @param {number} id @param {object} data */
  async updateStatus(auth, id, data) {
    try {
      const existing = await leadRepo.findDetailed(id);
      if (!existing) throw new NotFoundError('Lead', id);
      assertLeadAccess(existing, auth);

      const updated = await leadRepo.update(id, { status: data.status }, { include: LEAD_INCLUDE });
      return leadDto(updated, auth);
    } catch (error) {
      logger.error('LeadsService.updateStatus failed', { id, error: error.message });
      throw error;
    }
  },
};

module.exports = LeadsService;
