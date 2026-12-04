'use strict';

const prisma = require('../../config/database');
const landlordRepo = require('../../repositories/landlord.repository');
const userRepo = require('../../repositories/user.repository');
const { serializeLandlordProfile } = require('../../core/utils/landlord.serializer');
const { buildPaginationMeta } = require('../../core/helpers/pagination.helper');
const { buildVerificationUrl } = require('../../uploads/verification.multer');
const { normalizeCnicNumber } = require('../../core/helpers/landlord-auth.helper');
const { sanitizePhoneForStorage } = require('../../core/helpers/phone.helper');
const { buildAvatarUrl } = require('../../uploads/avatar.multer');
const logger = require('../../config/logger');
const {
  enqueueLandlordVerificationApprovedEmail,
  enqueueLandlordVerificationRejectedEmail,
} = require('../../core/helpers/email-queue.helper');
const { getLandlordAppUrl } = require('../../core/helpers/app-url.helper');
const { createLandlordVerificationResubmitNotification } = require('../../core/helpers/landlord-notification.helper');
const { NotFoundError, BadRequestError, ConflictError } = require('../../core/traits/error.traits');

/**
 * MESSAGE leads stay NEW until contacted — sync ones whose thread is already read.
 * @param {number} landlordId
 */
async function syncReadMessageLeads(landlordId) {
  const participants = await prisma.messageThreadParticipant.findMany({
    where: { userId: landlordId, unreadCount: 0 },
    select: {
      thread: {
        select: {
          propertyId: true,
          participants: { select: { userId: true } },
        },
      },
    },
  });

  await Promise.all(
    participants.map(async ({ thread }) => {
      const studentIds = thread.participants
        .map((p) => p.userId)
        .filter((id) => id !== landlordId);
      if (!studentIds.length) return;

      await prisma.propertyLead.updateMany({
        where: {
          propertyId: thread.propertyId,
          studentId: { in: studentIds },
          channel: 'MESSAGE',
          status: 'NEW',
        },
        data: { status: 'CONTACTED' },
      });
    }),
  );
}

const LandlordsService = {
  /** @param {number} userId */
  async getMyProfile(userId) {
    try {
      const profile = await landlordRepo.findByUserId(userId);
      if (!profile) throw new NotFoundError('Landlord profile');
      return serializeLandlordProfile(profile);
    } catch (error) {
      logger.error('LandlordsService.getMyProfile failed', { userId, error: error.message });
      throw error;
    }
  },

  /** @param {number} userId @param {object} data */
  async updateMyProfile(userId, data) {
    try {
      const existing = await landlordRepo.findByUserId(userId);
      if (!existing) throw new NotFoundError('Landlord profile');

      const payload = LandlordsService._pickPayload(data);
      if (payload.phone !== undefined) {
        payload.phone = sanitizePhoneForStorage(payload.phone);
        if (payload.phone && await userRepo.isPhoneTaken(payload.phone, userId)) {
          throw new ConflictError('Phone number already registered');
        }
      }

      await landlordRepo.update(existing.id, payload);
      const refreshed = await landlordRepo.findByUserId(userId);
      return serializeLandlordProfile(refreshed);
    } catch (error) {
      logger.error('LandlordsService.updateMyProfile failed', { userId, error: error.message });
      throw error;
    }
  },

  /**
   * Upload CNIC / ownership documents and complete landlord profile.
   * @param {number} userId
   * @param {object} files - multer files object
   * @param {{ cnicNumber: string }} data
   */
  async uploadDocuments(userId, files, data) {
    try {
      const existing = await landlordRepo.findByUserId(userId);
      if (!existing) throw new NotFoundError('Landlord profile');

      const cnicFrontUrl = files.cnicFront?.[0]
        ? buildVerificationUrl(files.cnicFront[0].filename)
        : existing.cnicFrontUrl;
      const cnicBackUrl = files.cnicBack?.[0]
        ? buildVerificationUrl(files.cnicBack[0].filename)
        : existing.cnicBackUrl;
      const ownershipProofUrl = files.ownershipProof?.[0]
        ? buildVerificationUrl(files.ownershipProof[0].filename)
        : existing.ownershipProofUrl;

      if (!files.cnicFront?.[0] || !files.cnicBack?.[0] || !files.ownershipProof?.[0]) {
        throw new BadRequestError('CNIC front, CNIC back, and property ownership proof are required');
      }

      const payload = {
        cnicNumber: normalizeCnicNumber(data.cnicNumber),
        cnicFrontUrl,
        cnicBackUrl,
        ownershipProofUrl,
        cnicStatus: 'PENDING',
        verificationStatus: existing.verificationStatus === 'APPROVED' ? 'APPROVED' : 'PENDING',
        rejectionReason: null,
      };

      await landlordRepo.update(existing.id, payload);
      const refreshed = await landlordRepo.findByUserId(userId);
      return serializeLandlordProfile(refreshed);
    } catch (error) {
      logger.error('LandlordsService.uploadDocuments failed', { userId, error: error.message });
      throw error;
    }
  },

  /**
   * Upload profile avatar image.
   * @param {number} userId
   * @param {Express.Multer.File|undefined} file
   */
  async uploadAvatar(userId, file) {
    try {
      const existing = await landlordRepo.findByUserId(userId);
      if (!existing) throw new NotFoundError('Landlord profile');
      if (!file) throw new BadRequestError('Upload an image (field: avatar)');

      await landlordRepo.update(existing.id, {
        avatarUrl: buildAvatarUrl(file.filename),
      });
      const refreshed = await landlordRepo.findByUserId(userId);
      return serializeLandlordProfile(refreshed);
    } catch (error) {
      logger.error('LandlordsService.uploadAvatar failed', { userId, error: error.message });
      throw error;
    }
  },

  /** Admin list */
  async list(filters) {
    try {
      const paginated = filters.paginated !== 'false';
      const profileWhere = {};
      if (filters.verificationStatus) profileWhere.verificationStatus = filters.verificationStatus;
      if (filters.cnicStatus) profileWhere.cnicStatus = filters.cnicStatus;
      if (filters.city) profileWhere.city = { contains: filters.city };

      const where = {
        role: 'LANDLORD',
        status: filters.status ?? { not: 'DELETED' },
        landlordProfile: Object.keys(profileWhere).length
          ? { is: profileWhere }
          : { isNot: null },
      };

      if (filters.search) {
        where.OR = [
          { email: { contains: filters.search } },
          { landlordProfile: { is: { fullName: { contains: filters.search } } } },
          { landlordProfile: { is: { businessName: { contains: filters.search } } } },
        ];
      }

      const orderBy = { createdAt: filters.sortOrder === 'asc' ? 'asc' : 'desc' };

      if (!paginated) {
        const users = await prisma.user.findMany({
          where,
          orderBy,
          include: { landlordProfile: true },
        });
        const items = await Promise.all(
          users.map(async (u) => serializeLandlordProfile(await landlordRepo.findByUserId(u.id))),
        );
        return { items, paginated: false };
      }

      const page = filters.page ?? 1;
      const limit = filters.limit ?? 50;
      const skip = (page - 1) * limit;

      const [total, users] = await Promise.all([
        prisma.user.count({ where }),
        prisma.user.findMany({ where, orderBy, skip, take: limit, include: { landlordProfile: true } }),
      ]);

      const items = await Promise.all(
        users.map(async (u) => serializeLandlordProfile(await landlordRepo.findByUserId(u.id))),
      );

      return {
        items,
        paginated: true,
        ...buildPaginationMeta(total, page, limit),
      };
    } catch (error) {
      logger.error('LandlordsService.list failed', { error: error.message });
      throw error;
    }
  },

  /** Admin get by user id */
  async getByUserId(userId) {
    try {
      const profile = await landlordRepo.findByUserId(userId);
      if (!profile) throw new NotFoundError('Landlord', userId);
      return serializeLandlordProfile(profile);
    } catch (error) {
      logger.error('LandlordsService.getByUserId failed', { userId, error: error.message });
      throw error;
    }
  },

  /** Admin approve verification */
  async approveVerification(userId) {
    try {
      return LandlordsService._verificationTransition(userId, {
        verificationStatus: 'APPROVED',
        cnicStatus: 'APPROVED',
        verifiedAt: new Date(),
        rejectionReason: null,
      });
    } catch (error) {
      logger.error('LandlordsService.approveVerification failed', { userId, error: error.message });
      throw error;
    }
  },

  /** Admin request landlord to resubmit verification documents with a reason. */
  async rejectVerification(userId, rejectionReason) {
    try {
      const profile = await landlordRepo.findByUserId(userId);
      if (!profile) throw new NotFoundError('Landlord', userId);
      if (profile.verificationStatus !== 'PENDING') {
        throw new BadRequestError('Only pending verification submissions can be sent back for resubmit');
      }

      return LandlordsService._verificationTransition(userId, {
        verificationStatus: 'REJECTED',
        cnicStatus: 'REJECTED',
        verifiedAt: null,
        rejectionReason,
      });
    } catch (error) {
      logger.error('LandlordsService.rejectVerification failed', { userId, error: error.message });
      throw error;
    }
  },

  async _verificationTransition(userId, data) {
    const profile = await landlordRepo.findByUserId(userId);
    if (!profile) throw new NotFoundError('Landlord', userId);

    if (profile.verificationStatus === 'APPROVED' && data.verificationStatus === 'APPROVED') {
      throw new BadRequestError('Landlord is already verified');
    }
    if (data.verificationStatus === 'APPROVED' && profile.verificationStatus !== 'PENDING') {
      throw new BadRequestError('Only pending verification can be approved');
    }

    await landlordRepo.update(profile.id, data);
    const refreshed = await landlordRepo.findByUserId(userId);
    const email = refreshed.user?.email;
    const fullName = refreshed.fullName ?? 'Landlord';

    if (email && data.verificationStatus === 'APPROVED') {
      enqueueLandlordVerificationApprovedEmail({
        to: email,
        fullName,
        dashboardUrl: getLandlordAppUrl(),
      }).catch((err) => {
        logger.error('Failed to queue landlord approved email', { userId, error: err.message });
      });
    }

    if (data.verificationStatus === 'REJECTED') {
      const resubmitUrl = `${getLandlordAppUrl()}/verification/documents`;

      createLandlordVerificationResubmitNotification({
        userId,
        reason: data.rejectionReason ?? '',
      });

      if (email) {
        enqueueLandlordVerificationRejectedEmail({
          to: email,
          fullName,
          reason: data.rejectionReason ?? null,
          profileUrl: resubmitUrl,
        }).catch((err) => {
          logger.error('Failed to queue landlord resubmit email', { userId, error: err.message });
        });
      }
    }

    return serializeLandlordProfile(refreshed);
  },

  /** Admin: suspend/activate landlord account (user id) */
  async updateUserStatus(userId, status) {
    try {
      const user = await prisma.user.findFirst({
        where: { id: userId, role: 'LANDLORD' },
      });
      if (!user) throw new NotFoundError('Landlord', userId);

      await prisma.user.update({
        where: { id: userId },
        data: { status },
      });

      const refreshed = await landlordRepo.findByUserId(userId);
      return serializeLandlordProfile(refreshed);
    } catch (error) {
      logger.error('LandlordsService.updateUserStatus failed', { userId, error: error.message });
      throw error;
    }
  },

  /**
   * Admin: permanently delete landlord account and related data (hard delete).
   * Removes listings, SEO, messages, ledgers, and complaints that would block deletion.
   * @param {number} userId
   */
  async hardDelete(userId) {
    try {
      const user = await prisma.user.findFirst({
        where: { id: userId, role: 'LANDLORD' },
        select: { id: true, email: true },
      });
      if (!user) throw new NotFoundError('Landlord', userId);

      await prisma.$transaction(async (tx) => {
        const properties = await tx.property.findMany({
          where: { landlordId: userId },
          select: { slug: true },
        });
        const pagePaths = properties
          .map((p) => String(p.slug ?? '').trim())
          .filter(Boolean)
          .map((slug) => `/properties/${slug.replace(/^\/+/, '')}`);

        if (pagePaths.length) {
          await tx.seoPageMetadata.deleteMany({
            where: { pagePath: { in: pagePaths } },
          });
        }

        // Messages have no onDelete Cascade on senderId
        await tx.message.deleteMany({ where: { senderId: userId } });
        await tx.messageThreadParticipant.deleteMany({ where: { userId } });

        // Listings (threads/media/leads/reviews cascade from property)
        await tx.property.deleteMany({ where: { landlordId: userId } });

        // Own ledger (payments/reminders/proofs cascade)
        await tx.landlordLedger.deleteMany({ where: { landlordId: userId } });

        // Reassign ledger rows where this user is createdBy / recordedBy (no Cascade)
        const needsReassign =
          (await tx.landlordLedger.count({ where: { createdById: userId } })) > 0
          || (await tx.landlordLedgerPayment.count({ where: { recordedById: userId } })) > 0;

        if (needsReassign) {
          const admin = await tx.user.findFirst({
            where: { role: 'ADMIN', id: { not: userId }, status: { not: 'DELETED' } },
            select: { id: true },
            orderBy: { id: 'asc' },
          });
          if (!admin) {
            throw new ConflictError(
              'Cannot delete this landlord because ledger records reference the account and no admin exists to reassign them.',
            );
          }
          await tx.landlordLedger.updateMany({
            where: { createdById: userId },
            data: { createdById: admin.id },
          });
          await tx.landlordLedgerPayment.updateMany({
            where: { recordedById: userId },
            data: { recordedById: admin.id },
          });
        }

        await tx.landlordLedgerPaymentProof.updateMany({
          where: { reviewedById: userId },
          data: { reviewedById: null },
        });

        // Complaints: complainantId has no Cascade; landlordId is SetNull
        await tx.complaint.deleteMany({ where: { complainantId: userId } });
        await tx.complaint.updateMany({
          where: { landlordId: userId },
          data: { landlordId: null },
        });

        await tx.user.delete({ where: { id: userId } });
      }, { timeout: 60000 });

      logger.info('Landlord hard-deleted', { userId, email: user.email });
      return { id: userId };
    } catch (error) {
      logger.error('LandlordsService.hardDelete failed', { userId, error: error.message });
      if (error instanceof ConflictError || error instanceof NotFoundError || error instanceof BadRequestError) {
        throw error;
      }
      if (error.code === 'P2003') {
        throw new ConflictError(
          'Cannot delete this landlord because related records still reference the account. Resolve those first, then try again.',
        );
      }
      throw error;
    }
  },

  /** Landlord dashboard aggregates */
  async getDashboardOverview(landlordId) {
    try {
      await syncReadMessageLeads(landlordId);

      const since = new Date();
      since.setDate(since.getDate() - 30);
      since.setHours(0, 0, 0, 0);

      const propertyIds = (
        await prisma.property.findMany({
          where: { landlordId },
          select: { id: true, averageRating: true, reviewCount: true },
        })
      ).map((p) => p.id);

      const [
        activeListings,
        pendingListings,
        newLeads,
        openComplaints,
        unansweredReviews,
        pendingBookings,
        unreadMessagesAgg,
        recentLeadsRows,
        leadsByChannelRows,
        analyticsRows,
      ] = await Promise.all([
        prisma.property.count({ where: { landlordId, status: 'ACTIVE' } }),
        prisma.property.count({ where: { landlordId, status: 'PENDING' } }),
        prisma.propertyLead.count({
          where: {
            property: { landlordId },
            status: 'NEW',
            channel: { in: ['MESSAGE', 'WHATSAPP', 'PHONE'] },
          },
        }),
        prisma.complaint.count({
          where: {
            landlordId,
            status: { in: ['PENDING', 'AWAITING_RESPONSE'] },
          },
        }),
        prisma.review.count({
          where: {
            property: { landlordId },
            status: 'APPROVED',
            landlordReply: null,
          },
        }),
        prisma.booking.count({
          where: {
            property: { landlordId },
            status: 'INQUIRY_SENT',
          },
        }),
        prisma.messageThreadParticipant.aggregate({
          where: { userId: landlordId },
          _sum: { unreadCount: true },
        }),
        prisma.propertyLead.findMany({
          where: { property: { landlordId } },
          orderBy: { createdAt: 'desc' },
          take: 5,
          include: {
            property: { select: { title: true } },
            student: {
              select: {
                studentProfile: { select: { fullName: true } },
                email: true,
              },
            },
          },
        }),
        prisma.propertyLead.groupBy({
          by: ['channel'],
          where: { property: { landlordId } },
          _count: { _all: true },
        }),
        propertyIds.length
          ? prisma.propertyAnalyticsDaily.findMany({
            where: { propertyId: { in: propertyIds }, date: { gte: since } },
            orderBy: { date: 'asc' },
          })
          : Promise.resolve([]),
      ]);

      const props = await prisma.property.findMany({
        where: { landlordId, reviewCount: { gt: 0 } },
        select: { averageRating: true, reviewCount: true },
      });

      let avgRating = null;
      let totalReviews = 0;
      let ratingSum = 0;
      for (const p of props) {
        const rc = p.reviewCount ?? 0;
        if (rc > 0 && p.averageRating != null) {
          ratingSum += Number(p.averageRating) * rc;
          totalReviews += rc;
        }
      }
      if (totalReviews > 0) {
        avgRating = Math.round((ratingSum / totalReviews) * 10) / 10;
      }

      const seriesMap = new Map();
      let views30d = 0;
      let leads30dFromAnalytics = 0;

      for (const row of analyticsRows) {
        const key = row.date.toISOString().slice(0, 10);
        const existing = seriesMap.get(key) ?? { date: key, views: 0, leads: 0 };
        existing.views += row.views;
        existing.leads += row.messageLeads;
        seriesMap.set(key, existing);
        views30d += row.views;
        leads30dFromAnalytics += row.messageLeads;
      }

      const viewsSeries = Array.from(seriesMap.values()).map((entry) => ({
        date: entry.date,
        views: entry.views,
        leads: entry.leads,
      }));

      const CHANNEL_LABELS = {
        MESSAGE: 'Messages',
        WHATSAPP: 'WhatsApp',
        PHONE: 'Phone',
        SAVE: 'Saved',
        VIEW: 'Views',
      };

      const leadsByChannel = leadsByChannelRows.map((row) => ({
        channel: CHANNEL_LABELS[row.channel] ?? row.channel,
        count: row._count._all,
      }));

      const recentLeads = recentLeadsRows.map((lead) => ({
        id: lead.id,
        studentName: lead.student?.studentProfile?.fullName ?? lead.guestName ?? 'Guest',
        propertyTitle: lead.property?.title ?? 'Property',
        channel: CHANNEL_LABELS[lead.channel] ?? lead.channel,
        createdAt: lead.createdAt,
      }));

      return {
        stats: {
          activeListings,
          pendingListings,
          views30d,
          newLeads,
          leads30d: leads30dFromAnalytics,
          unreadMessages: unreadMessagesAgg._sum.unreadCount ?? 0,
          avgRating,
          openComplaints,
          unansweredReviews,
          pendingBookings,
        },
        viewsSeries,
        leadsByChannel,
        recentLeads,
      };
    } catch (error) {
      logger.error('LandlordsService.getDashboardOverview failed', { landlordId, error: error.message });
      throw error;
    }
  },

  _pickPayload(data) {
    const payload = {};
    const fields = [
      'fullName', 'phone', 'businessName', 'avatarUrl', 'city', 'cnicNumber', 'notificationPrefs',
    ];
    for (const key of fields) {
      if (data[key] !== undefined) {
        payload[key] = typeof data[key] === 'string' ? data[key].trim() : data[key];
      }
    }
    return payload;
  },
};

module.exports = LandlordsService;
