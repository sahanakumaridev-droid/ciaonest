'use strict';

const prisma = require('../../config/database');
const { serializeReferral, serializeReferralStats } = require('../../core/utils/referral.serializer');
const { buildPaginationMeta } = require('../../core/helpers/pagination.helper');
const logger = require('../../config/logger');
const { enqueueReferralInviteEmail } = require('../../core/helpers/email-queue.helper');
const { getStudentAppUrl } = require('../../core/helpers/app-url.helper');
const { NotFoundError, BadRequestError, ConflictError } = require('../../core/traits/error.traits');

const REFERRAL_SIGNUP_POINTS = 250;

const ReferralsService = {
  async getMyStats(studentId) {
    try {
      const profile = await prisma.studentProfile.findUnique({
        where: { userId: studentId },
      });
      if (!profile) throw new NotFoundError('Student profile');

      const referrals = await prisma.referral.findMany({
        where: { referrerId: studentId },
        orderBy: { createdAt: 'desc' },
        include: {
          referredUser: {
            select: {
              id: true,
              email: true,
              studentProfile: { select: { fullName: true } },
            },
          },
        },
      });

      return serializeReferralStats(profile, referrals);
    } catch (error) {
      logger.error('ReferralsService.getMyStats failed', { studentId, error: error.message });
      throw error;
    }
  },

  async invite(studentId, data) {
    try {
      const profile = await prisma.studentProfile.findUnique({
        where: { userId: studentId },
      });
      if (!profile) throw new NotFoundError('Student profile');

      const email = data.referredEmail.trim().toLowerCase();

      const existingUser = await prisma.user.findUnique({ where: { email } });
      if (existingUser) {
        throw new BadRequestError('This email is already registered');
      }

      const duplicate = await prisma.referral.findFirst({
        where: { referrerId: studentId, referredEmail: email },
      });
      if (duplicate) throw new ConflictError('Invite already sent to this email');

      const referral = await prisma.referral.create({
        data: {
          referrerId: studentId,
          referredEmail: email,
          code: profile.referralCode,
        },
        include: {
          referredUser: {
            select: {
              id: true,
              email: true,
              studentProfile: { select: { fullName: true } },
            },
          },
        },
      });

      const signupUrl = `${getStudentAppUrl()}/signup?ref=${encodeURIComponent(profile.referralCode)}`;
      enqueueReferralInviteEmail({
        to: email,
        referrerName: profile.fullName ?? 'A CiaoNest student',
        signupUrl,
      }).catch((err) => {
        logger.error('Failed to queue referral invite email', { studentId, error: err.message });
      });

      return serializeReferral(referral);
    } catch (error) {
      logger.error('ReferralsService.invite failed', { studentId, error: error.message });
      throw error;
    }
  },

  async list(filters) {
    try {
      const paginated = filters.paginated !== 'false';
      const where = {};
      if (filters.referrerId) where.referrerId = filters.referrerId;
      if (filters.code) where.code = filters.code;

      const orderBy = { createdAt: filters.sortOrder === 'asc' ? 'asc' : 'desc' };
      const include = {
        referrer: {
          select: {
            id: true,
            email: true,
            studentProfile: { select: { fullName: true, referralCode: true } },
          },
        },
        referredUser: {
          select: {
            id: true,
            email: true,
            studentProfile: { select: { fullName: true } },
          },
        },
      };

      if (!paginated) {
        const rows = await prisma.referral.findMany({ where, orderBy, include });
        return { items: rows.map(serializeReferral), paginated: false };
      }

      const page = filters.page ?? 1;
      const limit = filters.limit ?? 50;
      const skip = (page - 1) * limit;

      const [total, rows] = await Promise.all([
        prisma.referral.count({ where }),
        prisma.referral.findMany({ where, orderBy, skip, take: limit, include }),
      ]);

      return {
        items: rows.map(serializeReferral),
        paginated: true,
        ...buildPaginationMeta(total, page, limit),
      };
    } catch (error) {
      logger.error('ReferralsService.list failed', { error: error.message });
      throw error;
    }
  },

  /**
   * Link referral and award signup points when a referred user registers.
   * @param {number} referredUserId
   * @param {string} code
   */
  async completeSignup(referredUserId, code) {
    const trimmedCode = code?.trim();
    if (!trimmedCode) return null;

    try {
      const referredUser = await prisma.user.findUnique({
        where: { id: referredUserId },
        select: { id: true, email: true, role: true },
      });
      if (!referredUser || referredUser.role !== 'STUDENT') return null;

      const referrerProfile = await prisma.studentProfile.findUnique({
        where: { referralCode: trimmedCode },
        select: { userId: true },
      });
      if (!referrerProfile || referrerProfile.userId === referredUserId) return null;

      const email = referredUser.email.trim().toLowerCase();

      const alreadyCredited = await prisma.referral.findFirst({
        where: { referredUserId, signupCompleted: true },
      });
      if (alreadyCredited) return alreadyCredited;

      let referral = await prisma.referral.findFirst({
        where: {
          referrerId: referrerProfile.userId,
          referredEmail: email,
          signupCompleted: false,
        },
      });

      if (!referral) {
        referral = await prisma.referral.findFirst({
          where: {
            code: trimmedCode,
            referredEmail: email,
            signupCompleted: false,
          },
        });
      }

      const result = await prisma.$transaction(async (tx) => {
        let row = referral;
        if (!row) {
          row = await tx.referral.create({
            data: {
              referrerId: referrerProfile.userId,
              referredEmail: email,
              referredUserId,
              code: trimmedCode,
              signupCompleted: true,
              creditPoints: REFERRAL_SIGNUP_POINTS,
            },
          });
        } else if (!row.signupCompleted) {
          row = await tx.referral.update({
            where: { id: row.id },
            data: {
              referredUserId,
              signupCompleted: true,
              creditPoints: REFERRAL_SIGNUP_POINTS,
            },
          });
        }

        await tx.studentProfile.update({
          where: { userId: referrerProfile.userId },
          data: { referralPoints: { increment: REFERRAL_SIGNUP_POINTS } },
        });

        return row;
      });

      logger.info('Referral signup points awarded', {
        referrerId: referrerProfile.userId,
        referredUserId,
        points: REFERRAL_SIGNUP_POINTS,
      });

      return result;
    } catch (error) {
      logger.error('ReferralsService.completeSignup failed', {
        referredUserId,
        error: error.message,
      });
      return null;
    }
  },

  REFERRAL_SIGNUP_POINTS,
};

module.exports = ReferralsService;
