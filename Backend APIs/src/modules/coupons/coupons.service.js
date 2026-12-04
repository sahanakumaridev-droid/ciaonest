'use strict';

const prisma = require('../../config/database');
const { serializeCoupon } = require('../../core/utils/coupon.serializer');
const { buildPaginationMeta } = require('../../core/helpers/pagination.helper');
const logger = require('../../config/logger');
const {
  NotFoundError,
  BadRequestError,
  ConflictError,
} = require('../../core/traits/error.traits');

const COUPON_INCLUDE = {
  universities: {
    include: {
      university: { select: { id: true, name: true, shortName: true, slug: true } },
    },
  },
};

const CouponsService = {
  async list(auth, filters) {
    try {
      const paginated = filters.paginated !== 'false';
      const where = {};
      const now = new Date();

      if (auth.userRole !== 'ADMIN') {
        where.status = 'ACTIVE';
        where.startsAt = { lte: now };
        where.expiresAt = { gte: now };
      } else if (filters.status) {
        where.status = filters.status;
      }

      const orderBy = { createdAt: filters.sortOrder === 'asc' ? 'asc' : 'desc' };

      if (!paginated) {
        const rows = await prisma.coupon.findMany({ where, orderBy, include: COUPON_INCLUDE });
        return { items: rows.map(serializeCoupon), paginated: false };
      }

      const page = filters.page ?? 1;
      const limit = filters.limit ?? 50;
      const skip = (page - 1) * limit;

      const [total, rows] = await Promise.all([
        prisma.coupon.count({ where }),
        prisma.coupon.findMany({ where, orderBy, skip, take: limit, include: COUPON_INCLUDE }),
      ]);

      return {
        items: rows.map(serializeCoupon),
        paginated: true,
        ...buildPaginationMeta(total, page, limit),
      };
    } catch (error) {
      logger.error('CouponsService.list failed', { error: error.message });
      throw error;
    }
  },

  async getById(id) {
    const coupon = await prisma.coupon.findFirst({
      where: { id },
      include: COUPON_INCLUDE,
    });
    if (!coupon) throw new NotFoundError('Coupon', id);
    return serializeCoupon(coupon);
  },

  async create(adminId, data) {
    try {
      const code = data.code.trim().toUpperCase();
      const exists = await prisma.coupon.findUnique({ where: { code } });
      if (exists) throw new ConflictError('Coupon code already exists');

      if (data.expiresAt <= data.startsAt) {
        throw new BadRequestError('expiresAt must be after startsAt');
      }

      const coupon = await prisma.$transaction(async (tx) => {
        const created = await tx.coupon.create({
          data: {
            code,
            type: data.type,
            discountValue: data.discountValue,
            status: data.status ?? 'ACTIVE',
            usageLimit: data.usageLimit ?? null,
            startsAt: data.startsAt,
            expiresAt: data.expiresAt,
            createdById: adminId,
          },
        });

        if (data.universityIds?.length) {
          await tx.couponUniversity.createMany({
            data: data.universityIds.map((universityId) => ({
              couponId: created.id,
              universityId,
            })),
          });
        }

        return tx.coupon.findFirst({
          where: { id: created.id },
          include: COUPON_INCLUDE,
        });
      });

      return serializeCoupon(coupon);
    } catch (error) {
      logger.error('CouponsService.create failed', { error: error.message });
      throw error;
    }
  },

  async update(id, data) {
    try {
      const existing = await prisma.coupon.findFirst({ where: { id } });
      if (!existing) throw new NotFoundError('Coupon', id);

      if (data.code) {
        const code = data.code.trim().toUpperCase();
        const dup = await prisma.coupon.findFirst({
          where: { code, id: { not: id } },
        });
        if (dup) throw new ConflictError('Coupon code already exists');
      }

      const coupon = await prisma.$transaction(async (tx) => {
        const payload = {};
        const fields = ['type', 'discountValue', 'status', 'usageLimit', 'startsAt', 'expiresAt'];
        for (const key of fields) {
          if (data[key] !== undefined) payload[key] = data[key];
        }
        if (data.code) payload.code = data.code.trim().toUpperCase();

        await tx.coupon.update({ where: { id }, data: payload });

        if (data.universityIds) {
          await tx.couponUniversity.deleteMany({ where: { couponId: id } });
          if (data.universityIds.length) {
            await tx.couponUniversity.createMany({
              data: data.universityIds.map((universityId) => ({ couponId: id, universityId })),
            });
          }
        }

        return tx.coupon.findFirst({ where: { id }, include: COUPON_INCLUDE });
      });

      return serializeCoupon(coupon);
    } catch (error) {
      logger.error('CouponsService.update failed', { id, error: error.message });
      throw error;
    }
  },

  async validateCode(code, userId) {
    const coupon = await CouponsService._findValidCoupon(code);
    if (coupon.type === 'UNIVERSITY' && userId) {
      const profile = await prisma.studentProfile.findUnique({ where: { userId } });
      const allowed = coupon.universities.map((u) => u.universityId);
      if (profile?.universityId && !allowed.includes(profile.universityId)) {
        throw new BadRequestError('Coupon not valid for your university');
      }
    }
    return serializeCoupon(coupon);
  },

  async redeem(userId, couponId, data) {
    try {
      const coupon = await prisma.coupon.findFirst({
        where: { id: couponId },
        include: COUPON_INCLUDE,
      });
      if (!coupon) throw new NotFoundError('Coupon', couponId);

      await CouponsService._assertRedeemable(coupon);

      const already = await prisma.couponRedemption.findFirst({
        where: { couponId, userId },
      });
      if (already) throw new ConflictError('You have already redeemed this coupon');

      await prisma.$transaction([
        prisma.couponRedemption.create({
          data: {
            couponId,
            userId,
            propertyId: data.propertyId ?? null,
          },
        }),
        prisma.coupon.update({
          where: { id: couponId },
          data: { usedCount: { increment: 1 } },
        }),
      ]);

      return serializeCoupon(await prisma.coupon.findFirst({
        where: { id: couponId },
        include: COUPON_INCLUDE,
      }));
    } catch (error) {
      logger.error('CouponsService.redeem failed', { couponId, error: error.message });
      throw error;
    }
  },

  async _findValidCoupon(code) {
    const coupon = await prisma.coupon.findUnique({
      where: { code: code.trim().toUpperCase() },
      include: COUPON_INCLUDE,
    });
    if (!coupon) throw new NotFoundError('Coupon');
    await CouponsService._assertRedeemable(coupon);
    return coupon;
  },

  async _assertRedeemable(coupon) {
    const now = new Date();
    if (coupon.status !== 'ACTIVE') throw new BadRequestError('Coupon is not active');
    if (coupon.startsAt > now) throw new BadRequestError('Coupon is not yet valid');
    if (coupon.expiresAt < now) throw new BadRequestError('Coupon has expired');
    if (coupon.usageLimit != null && coupon.usedCount >= coupon.usageLimit) {
      throw new BadRequestError('Coupon usage limit reached');
    }
  },
};

module.exports = CouponsService;
