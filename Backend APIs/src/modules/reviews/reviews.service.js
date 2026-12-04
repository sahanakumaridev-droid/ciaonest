'use strict';

const prisma = require('../../config/database');
const reviewRepo = require('../../repositories/review.repository');
const { REVIEW_INCLUDE } = require('../../repositories/review.repository');
const { serializeReview } = require('../../core/utils/review.serializer');
const { buildPaginationMeta } = require('../../core/helpers/pagination.helper');
const { recalcPropertyRating } = require('../../core/helpers/property-rating.helper');
const {
  requireActiveProperty,
  assertReviewAccess,
} = require('../../core/helpers/property-access.helper');
const logger = require('../../config/logger');
const {
  NotFoundError,
  ForbiddenError,
  BadRequestError,
  ConflictError,
} = require('../../core/traits/error.traits');

const ReviewsService = {
  async list(auth, filters) {
    try {
      const paginated = filters.paginated !== 'false';
      const where = ReviewsService._buildListWhere(auth, filters);
      const orderBy = { createdAt: filters.sortOrder === 'asc' ? 'asc' : 'desc' };

      if (!paginated) {
        const rows = await prisma.review.findMany({
          where,
          orderBy,
          include: REVIEW_INCLUDE,
        });
        return { items: rows.map(serializeReview), paginated: false };
      }

      const page = filters.page ?? 1;
      const limit = filters.limit ?? 50;
      const skip = (page - 1) * limit;

      const [total, rows] = await Promise.all([
        prisma.review.count({ where }),
        prisma.review.findMany({ where, orderBy, skip, take: limit, include: REVIEW_INCLUDE }),
      ]);

      return {
        items: rows.map(serializeReview),
        paginated: true,
        ...buildPaginationMeta(total, page, limit),
      };
    } catch (error) {
      logger.error('ReviewsService.list failed', { error: error.message });
      throw error;
    }
  },

  async getById(auth, id) {
    try {
      const review = await reviewRepo.findDetailed(id);
      if (!review) throw new NotFoundError('Review', id);
      assertReviewAccess(review, auth);
      return serializeReview(review);
    } catch (error) {
      logger.error('ReviewsService.getById failed', { id, error: error.message });
      throw error;
    }
  },

  async create(studentId, data) {
    try {
      await requireActiveProperty(data.propertyId);

      const existing = await prisma.review.findUnique({
        where: { propertyId_studentId: { propertyId: data.propertyId, studentId } },
      });
      if (existing) throw new ConflictError('You have already reviewed this property');

      const review = await prisma.$transaction(async (tx) => {
        const created = await tx.review.create({
          data: {
            propertyId: data.propertyId,
            studentId,
            status: 'APPROVED',
            overallRating: data.overallRating,
            cleanliness: data.cleanliness,
            security: data.security,
            internetQuality: data.internetQuality,
            facilities: data.facilities,
            location: data.location,
            valueForMoney: data.valueForMoney,
            body: data.body.trim(),
            media: data.mediaUrls?.length
              ? {
                  create: data.mediaUrls.map((url) => ({
                    type: 'IMAGE',
                    url,
                  })),
                }
              : undefined,
          },
          include: REVIEW_INCLUDE,
        });
        await recalcPropertyRating(data.propertyId, tx);
        return created;
      });

      return serializeReview(review);
    } catch (error) {
      logger.error('ReviewsService.create failed', { studentId, error: error.message });
      throw error;
    }
  },

  async landlordReply(landlordId, id, data) {
    try {
      const review = await reviewRepo.findDetailed(id);
      if (!review) throw new NotFoundError('Review', id);
      if (review.property.landlordId !== landlordId) throw new ForbiddenError();
      if (review.status !== 'APPROVED') {
        throw new BadRequestError('Can only reply to approved reviews');
      }

      const updated = await reviewRepo.update(id, {
        landlordReply: data.landlordReply.trim(),
        landlordReplyAt: new Date(),
      }, { include: REVIEW_INCLUDE });

      return serializeReview(updated);
    } catch (error) {
      logger.error('ReviewsService.landlordReply failed', { id, error: error.message });
      throw error;
    }
  },

  async approve(adminId, id) {
    try {
      const review = await reviewRepo.findDetailed(id);
      if (!review) throw new NotFoundError('Review', id);
      if (review.status !== 'PENDING') {
        throw new BadRequestError('Only pending reviews can be approved');
      }

      const updated = await prisma.$transaction(async (tx) => {
        const row = await tx.review.update({
          where: { id },
          data: {
            status: 'APPROVED',
            moderatedById: adminId,
            moderatedAt: new Date(),
          },
          include: REVIEW_INCLUDE,
        });
        await recalcPropertyRating(review.propertyId, tx);
        return row;
      });

      return serializeReview(updated);
    } catch (error) {
      logger.error('ReviewsService.approve failed', { id, error: error.message });
      throw error;
    }
  },

  async reject(adminId, id, data) {
    try {
      const review = await reviewRepo.findDetailed(id);
      if (!review) throw new NotFoundError('Review', id);
      if (review.status !== 'PENDING') {
        throw new BadRequestError('Only pending reviews can be rejected');
      }

      const updated = await reviewRepo.update(id, {
        status: 'REJECTED',
        flagged: true,
        flagReason: data.flagReason?.trim() ?? 'Rejected by moderator',
        moderatedById: adminId,
        moderatedAt: new Date(),
      }, { include: REVIEW_INCLUDE });

      return serializeReview(updated);
    } catch (error) {
      logger.error('ReviewsService.reject failed', { id, error: error.message });
      throw error;
    }
  },

  async remove(adminId, id) {
    try {
      const review = await reviewRepo.findDetailed(id);
      if (!review) throw new NotFoundError('Review', id);

      await prisma.$transaction(async (tx) => {
        await tx.review.delete({ where: { id } });
        await recalcPropertyRating(review.propertyId, tx);
      });

      return { id, propertyId: review.propertyId, removedById: adminId };
    } catch (error) {
      logger.error('ReviewsService.remove failed', { id, error: error.message });
      throw error;
    }
  },

  async flag(adminId, id, data) {
    try {
      const review = await reviewRepo.findDetailed(id);
      if (!review) throw new NotFoundError('Review', id);

      const updated = await reviewRepo.update(id, {
        flagged: data.flagged,
        flagReason: data.flagReason?.trim() ?? null,
        moderatedById: adminId,
        moderatedAt: new Date(),
      }, { include: REVIEW_INCLUDE });

      return serializeReview(updated);
    } catch (error) {
      logger.error('ReviewsService.flag failed', { id, error: error.message });
      throw error;
    }
  },

  _buildListWhere(auth, filters) {
    const where = {};

    if (filters.flagged === 'true') where.flagged = true;
    if (filters.flagged === 'false') where.flagged = false;

    if (filters.propertyId) {
      where.propertyId = filters.propertyId;

      if (auth.userRole === 'ADMIN') {
        if (filters.studentId) where.studentId = filters.studentId;
        if (filters.status) where.status = filters.status;
        return where;
      }

      if (auth.userRole === 'LANDLORD') {
        where.property = { landlordId: auth.userId };
        if (filters.status) where.status = filters.status;
        return where;
      }

      where.status = 'APPROVED';
      return where;
    }

    if (auth.userRole === 'ADMIN') {
      if (filters.studentId) where.studentId = filters.studentId;
      if (filters.status) where.status = filters.status;
      return where;
    }

    if (auth.userRole === 'STUDENT') {
      where.studentId = auth.userId;
      if (filters.status) where.status = filters.status;
      return where;
    }

    if (auth.userRole === 'LANDLORD') {
      where.property = { landlordId: auth.userId };
      if (filters.status) where.status = filters.status;
      return where;
    }

    where.status = 'APPROVED';
    return where;
  },
};

module.exports = ReviewsService;
