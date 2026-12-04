'use strict';

const prisma = require('../../config/database');
const { serializeSiteInquiry } = require('../../core/utils/site-inquiry.serializer');
const { buildPaginationMeta } = require('../../core/helpers/pagination.helper');
const logger = require('../../config/logger');
const { enqueueSiteInquiryConfirmationEmail } = require('../../core/helpers/email-queue.helper');
const { notifyAdminsSiteInquiry } = require('../../core/helpers/app-url.helper');
const { NotFoundError } = require('../../core/traits/error.traits');

const SiteInquiriesService = {
  async create(data) {
    try {
      const name = data.name.trim();
      const email = data.email.trim().toLowerCase();
      const message = data.message.trim();
      const subject = data.type === 'CONTACT' ? data.subject.trim() : null;

      const row = await prisma.siteInquiry.create({
        data: {
          type: data.type,
          name,
          email,
          phone: data.phone?.trim() || null,
          subject,
          message,
          programTitle: data.type === 'PROGRAM_APPLICATION' ? data.programTitle.trim() : null,
          userType: data.type === 'PROGRAM_APPLICATION' ? data.userType.trim() : null,
        },
      });

      enqueueSiteInquiryConfirmationEmail({
        to: email,
        name,
        type: data.type,
        subject,
      }).catch((err) => {
        logger.error('Failed to queue site inquiry confirmation email', { error: err.message });
      });

      notifyAdminsSiteInquiry({
        name,
        email,
        type: data.type,
        subject,
        message,
      }).catch((err) => {
        logger.error('Failed to notify admins of site inquiry', { error: err.message });
      });

      return serializeSiteInquiry(row);
    } catch (error) {
      logger.error('SiteInquiriesService.create failed', { error: error.message });
      throw error;
    }
  },

  async list(filters) {
    try {
      const paginated = filters.paginated !== 'false';
      const where = {};
      if (filters.type) where.type = filters.type;
      if (filters.status) where.status = filters.status;
      if (filters.search?.trim()) {
        const q = filters.search.trim();
        where.OR = [
          { name: { contains: q } },
          { email: { contains: q } },
          { subject: { contains: q } },
          { programTitle: { contains: q } },
        ];
      }

      const orderBy = { createdAt: filters.sortOrder === 'asc' ? 'asc' : 'desc' };

      if (!paginated) {
        const rows = await prisma.siteInquiry.findMany({ where, orderBy });
        return { items: rows.map(serializeSiteInquiry), paginated: false };
      }

      const page = filters.page ?? 1;
      const limit = filters.limit ?? 25;
      const skip = (page - 1) * limit;

      const [total, rows] = await Promise.all([
        prisma.siteInquiry.count({ where }),
        prisma.siteInquiry.findMany({ where, orderBy, skip, take: limit }),
      ]);

      return {
        items: rows.map(serializeSiteInquiry),
        paginated: true,
        ...buildPaginationMeta(total, page, limit),
      };
    } catch (error) {
      logger.error('SiteInquiriesService.list failed', { error: error.message });
      throw error;
    }
  },

  async getById(id) {
    try {
      const row = await prisma.siteInquiry.findUnique({ where: { id } });
      if (!row) throw new NotFoundError('Site inquiry', id);
      return serializeSiteInquiry(row);
    } catch (error) {
      logger.error('SiteInquiriesService.getById failed', { id, error: error.message });
      throw error;
    }
  },

  async updateStatus(id, status) {
    try {
      const row = await prisma.siteInquiry.update({
        where: { id },
        data: { status },
      });
      return serializeSiteInquiry(row);
    } catch (error) {
      if (error.code === 'P2025') throw new NotFoundError('Site inquiry', id);
      logger.error('SiteInquiriesService.updateStatus failed', { id, error: error.message });
      throw error;
    }
  },
};

module.exports = SiteInquiriesService;
