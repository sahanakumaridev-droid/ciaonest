'use strict';

const prisma = require('../../config/database');
const propertyRepo = require('../../repositories/property.repository');
const complaintRepo = require('../../repositories/complaint.repository');
const {
  COMPLAINT_INCLUDE,
  COMPLAINT_DETAIL_INCLUDE,
} = require('../../repositories/complaint.repository');
const { serializeComplaint } = require('../../core/utils/complaint.serializer');
const { buildPaginationMeta } = require('../../core/helpers/pagination.helper');
const { generateComplaintRefNo } = require('../../core/helpers/ref-no.helper');
const { assertComplaintAccess } = require('../../core/helpers/property-access.helper');
const logger = require('../../config/logger');
const { NotFoundError, ForbiddenError, BadRequestError } = require('../../core/traits/error.traits');

const ComplaintsService = {
  async list(auth, filters) {
    try {
      const paginated = filters.paginated !== 'false';
      const where = ComplaintsService._buildListWhere(auth, filters);
      const orderBy = { createdAt: filters.sortOrder === 'asc' ? 'asc' : 'desc' };

      if (!paginated) {
        const rows = await prisma.complaint.findMany({
          where,
          orderBy,
          include: COMPLAINT_INCLUDE,
        });
        return { items: rows.map((r) => serializeComplaint(r)), paginated: false };
      }

      const page = filters.page ?? 1;
      const limit = filters.limit ?? 50;
      const skip = (page - 1) * limit;

      const [total, rows] = await Promise.all([
        prisma.complaint.count({ where }),
        prisma.complaint.findMany({
          where,
          orderBy,
          skip,
          take: limit,
          include: COMPLAINT_INCLUDE,
        }),
      ]);

      return {
        items: rows.map((r) => serializeComplaint(r)),
        paginated: true,
        ...buildPaginationMeta(total, page, limit),
      };
    } catch (error) {
      logger.error('ComplaintsService.list failed', { error: error.message });
      throw error;
    }
  },

  async getById(auth, id) {
    try {
      const complaint = await complaintRepo.findDetailed(id, true);
      if (!complaint) throw new NotFoundError('Complaint', id);
      assertComplaintAccess(complaint, auth);

      const responses = auth.userRole === 'ADMIN'
        ? complaint.responses
        : complaint.responses.filter((r) => !r.isInternal);

      return serializeComplaint(
        { ...complaint, responses },
        { includeResponses: true },
      );
    } catch (error) {
      logger.error('ComplaintsService.getById failed', { id, error: error.message });
      throw error;
    }
  },

  async create(auth, data) {
    try {
      let propertyId = data.propertyId ?? null;
      if (!propertyId && data.listingUrl) {
        propertyId = await ComplaintsService._resolvePropertyIdFromListingUrl(data.listingUrl);
      }

      let landlordId = null;
      if (propertyId) {
        const property = await propertyRepo.findByIdDetailed(propertyId);
        if (!property) throw new NotFoundError('Property', propertyId);
        landlordId = property.landlordId;
      }

      let description = data.description.trim();
      if (data.listingUrl) {
        description = `Listing URL: ${data.listingUrl}\n\n${description}`;
      }

      const refNo = await generateComplaintRefNo();

      const complaint = await complaintRepo.create(
        {
          refNo,
          propertyId,
          complainantId: auth.userId,
          landlordId,
          subject: data.subject.trim(),
          description,
          type: data.type,
          priority: data.priority ?? 'MEDIUM',
          city: data.city?.trim() ?? null,
          evidence: data.evidenceUrls?.length
            ? {
                create: data.evidenceUrls.map((url) => ({
                  type: 'IMAGE',
                  url,
                })),
              }
            : undefined,
        },
        { include: COMPLAINT_INCLUDE },
      );

      return serializeComplaint(complaint);
    } catch (error) {
      logger.error('ComplaintsService.create failed', { error: error.message });
      throw error;
    }
  },

  async update(auth, id, data) {
    try {
      if (auth.userRole !== 'ADMIN') throw new ForbiddenError();

      const existing = await complaintRepo.findDetailed(id);
      if (!existing) throw new NotFoundError('Complaint', id);

      const payload = {};
      if (data.status) {
        payload.status = data.status;
        if (data.status === 'RESOLVED') payload.resolvedAt = new Date();
        if (data.status !== 'RESOLVED') payload.resolvedAt = null;
      }
      if (data.priority) payload.priority = data.priority;

      if (!Object.keys(payload).length) {
        throw new BadRequestError('No valid fields to update');
      }

      const updated = await complaintRepo.update(id, payload, { include: COMPLAINT_INCLUDE });
      return serializeComplaint(updated);
    } catch (error) {
      logger.error('ComplaintsService.update failed', { id, error: error.message });
      throw error;
    }
  },

  async addResponse(auth, id, data) {
    try {
      const complaint = await complaintRepo.findDetailed(id);
      if (!complaint) throw new NotFoundError('Complaint', id);
      assertComplaintAccess(complaint, auth);

      const isInternal = auth.userRole === 'ADMIN' ? (data.isInternal ?? false) : false;
      if (isInternal && auth.userRole !== 'ADMIN') {
        throw new ForbiddenError('Only admins can add internal notes');
      }

      await prisma.complaintResponse.create({
        data: {
          complaintId: id,
          authorId: auth.userId,
          body: data.body.trim(),
          isInternal,
        },
      });

      if (auth.userRole === 'LANDLORD' && complaint.status === 'PENDING') {
        await complaintRepo.update(id, { status: 'AWAITING_RESPONSE' });
      }

      return ComplaintsService.getById(auth, id);
    } catch (error) {
      logger.error('ComplaintsService.addResponse failed', { id, error: error.message });
      throw error;
    }
  },

  async _resolvePropertyIdFromListingUrl(listingUrl) {
    if (!listingUrl) return null;

    let path = listingUrl.trim();
    try {
      if (/^https?:\/\//i.test(path)) {
        path = new URL(path).pathname;
      }
    } catch {
      return null;
    }

    const match = path.match(/\/properties\/([^/?#]+)/i);
    if (!match) return null;

    const segment = decodeURIComponent(match[1]);
    if (/^\d+$/.test(segment)) return Number(segment);

    const property = await propertyRepo.findBySlug(segment);
    return property?.id ?? null;
  },

  _buildListWhere(auth, filters) {
    const where = {};

    if (filters.status) where.status = filters.status;
    if (filters.priority) where.priority = filters.priority;
    if (filters.type) where.type = filters.type;
    if (filters.propertyId) where.propertyId = filters.propertyId;

    if (auth.userRole === 'ADMIN') return where;

    if (auth.userRole === 'STUDENT' || auth.userRole === 'LANDLORD') {
      where.OR = [
        { complainantId: auth.userId },
        ...(auth.userRole === 'LANDLORD' ? [{ landlordId: auth.userId }] : []),
      ];
      return where;
    }

    throw new ForbiddenError();
  },
};

module.exports = ComplaintsService;
