'use strict';

const prisma = require('../../config/database');
const studentRepo = require('../../repositories/student.repository');
const userRepo = require('../../repositories/user.repository');
const { STUDENT_INCLUDE } = require('../../repositories/student.repository');
const { serializeStudentProfile } = require('../../core/utils/student.serializer');
const { buildPaginationMeta } = require('../../core/helpers/pagination.helper');
const { sanitizePhoneForStorage } = require('../../core/helpers/phone.helper');
const logger = require('../../config/logger');
const { NotFoundError, ConflictError } = require('../../core/traits/error.traits');

const StudentsService = {
  /** @param {number} userId */
  async getMyProfile(userId) {
    try {
      const profile = await studentRepo.findByUserId(userId);
      if (!profile) throw new NotFoundError('Student profile');
      return serializeStudentProfile(profile);
    } catch (error) {
      logger.error('StudentsService.getMyProfile failed', { userId, error: error.message });
      throw error;
    }
  },

  /** @param {number} userId @param {object} data */
  async updateMyProfile(userId, data) {
    try {
      const existing = await studentRepo.findByUserId(userId);
      if (!existing) throw new NotFoundError('Student profile');

      if (data.universityId) {
        const uni = await prisma.university.findFirst({
          where: { id: data.universityId, isActive: true },
        });
        if (!uni) throw new NotFoundError('University', data.universityId);
      }

      const payload = StudentsService._pickPayload(data);
      if (payload.phone !== undefined) {
        payload.phone = sanitizePhoneForStorage(payload.phone);
        if (payload.phone && await userRepo.isPhoneTaken(payload.phone, userId)) {
          throw new ConflictError('Phone number already registered');
        }
      }

      const updated = await studentRepo.update(existing.id, payload, {
        include: STUDENT_INCLUDE,
      });

      return serializeStudentProfile(updated);
    } catch (error) {
      logger.error('StudentsService.updateMyProfile failed', { userId, error: error.message });
      throw error;
    }
  },

  /** Admin list */
  async list(filters) {
    try {
      const paginated = filters.paginated !== 'false';
      const profileWhere = {};
      if (filters.city) profileWhere.city = { contains: filters.city };
      if (filters.universityId) profileWhere.universityId = filters.universityId;

      const where = {
        role: 'STUDENT',
        status: filters.status ?? { not: 'DELETED' },
        studentProfile: Object.keys(profileWhere).length
          ? { is: profileWhere }
          : { isNot: null },
      };

      if (filters.search) {
        where.OR = [
          { email: { contains: filters.search } },
          { studentProfile: { is: { fullName: { contains: filters.search } } } },
          { studentProfile: { is: { city: { contains: filters.search } } } },
        ];
      }

      const orderBy = { createdAt: filters.sortOrder === 'asc' ? 'asc' : 'desc' };

      const userInclude = {
        studentProfile: { include: { university: STUDENT_INCLUDE.university } },
        _count: { select: { savedProperties: true, leadsAsStudent: true } },
      };

      if (!paginated) {
        const users = await prisma.user.findMany({
          where,
          orderBy,
          include: userInclude,
        });
        return {
          items: users.map((u) =>
            serializeStudentProfile(
              { ...u.studentProfile, user: u },
              { savedCount: u._count.savedProperties, leadCount: u._count.leadsAsStudent },
            ),
          ),
          paginated: false,
        };
      }

      const page = filters.page ?? 1;
      const limit = filters.limit ?? 50;
      const skip = (page - 1) * limit;

      const [total, users] = await Promise.all([
        prisma.user.count({ where }),
        prisma.user.findMany({
          where,
          orderBy,
          skip,
          take: limit,
          include: userInclude,
        }),
      ]);

      return {
        items: users.map((u) =>
          serializeStudentProfile(
            { ...u.studentProfile, user: u },
            { savedCount: u._count.savedProperties, leadCount: u._count.leadsAsStudent },
          ),
        ),
        paginated: true,
        ...buildPaginationMeta(total, page, limit),
      };
    } catch (error) {
      logger.error('StudentsService.list failed', { error: error.message });
      throw error;
    }
  },

  /** Admin get by user id */
  async getByUserId(userId) {
    try {
      const user = await prisma.user.findFirst({
        where: { id: userId, role: 'STUDENT' },
        include: {
          studentProfile: { include: { university: STUDENT_INCLUDE.university } },
          _count: { select: { savedProperties: true, leadsAsStudent: true } },
        },
      });
      if (!user?.studentProfile) throw new NotFoundError('Student', userId);
      return serializeStudentProfile(
        { ...user.studentProfile, user },
        { savedCount: user._count.savedProperties, leadCount: user._count.leadsAsStudent },
      );
    } catch (error) {
      logger.error('StudentsService.getByUserId failed', { userId, error: error.message });
      throw error;
    }
  },

  /** Admin: update user account status (user id) */
  async updateUserStatus(userId, status) {
    try {
      const user = await prisma.user.findFirst({
        where: { id: userId, role: 'STUDENT' },
        include: { studentProfile: { include: { university: true } } },
      });
      if (!user?.studentProfile) throw new NotFoundError('Student', userId);

      await prisma.user.update({
        where: { id: userId },
        data: { status },
      });

      const refreshed = await prisma.user.findFirst({
        where: { id: userId },
        include: {
          studentProfile: { include: { university: true } },
          _count: { select: { savedProperties: true, leadsAsStudent: true } },
        },
      });

      return serializeStudentProfile(
        { ...refreshed.studentProfile, user: refreshed },
        {
          savedCount: refreshed._count.savedProperties,
          leadCount: refreshed._count.leadsAsStudent,
        },
      );
    } catch (error) {
      logger.error('StudentsService.updateUserStatus failed', { userId, error: error.message });
      throw error;
    }
  },

  _pickPayload(data) {
    const payload = {};
    const fields = [
      'fullName', 'phone', 'avatarUrl', 'universityId', 'program', 'yearOfStudy',
      'city', 'preferredAreas', 'budgetMin', 'budgetMax', 'genderPreference', 'notificationPrefs',
    ];
    for (const key of fields) {
      if (data[key] !== undefined) {
        payload[key] = typeof data[key] === 'string' ? data[key].trim() : data[key];
      }
    }
    return payload;
  },
};

module.exports = StudentsService;
