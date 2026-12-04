'use strict';

const prisma = require('../../config/database');
const { serializeJob, serializeJobApplication } = require('../../core/utils/job.serializer');
const { buildPaginationMeta } = require('../../core/helpers/pagination.helper');
const logger = require('../../config/logger');
const {
  NotFoundError,
  ForbiddenError,
  BadRequestError,
  ConflictError,
} = require('../../core/traits/error.traits');

const JOB_INCLUDE = {
  university: { select: { id: true, name: true, shortName: true, slug: true, city: true } },
  _count: { select: { applications: true } },
};

const APPLICATION_INCLUDE = {
  job: { include: JOB_INCLUDE },
  student: {
    select: {
      id: true,
      email: true,
      studentProfile: { select: { fullName: true, phone: true } },
    },
  },
};

const JobsService = {
  async list(auth, filters) {
    try {
      const paginated = filters.paginated !== 'false';
      const where = {};

      if (auth.userRole !== 'ADMIN') {
        where.status = 'ACTIVE';
        where.OR = [
          { deadline: null },
          { deadline: { gte: new Date() } },
        ];
      } else if (filters.status) {
        where.status = filters.status;
      }

      if (filters.jobType) where.jobType = filters.jobType;
      if (filters.city) where.city = { contains: filters.city };
      if (filters.universityId) where.universityId = filters.universityId;

      const orderBy = { createdAt: filters.sortOrder === 'asc' ? 'asc' : 'desc' };

      if (!paginated) {
        const rows = await prisma.job.findMany({ where, orderBy, include: JOB_INCLUDE });
        return {
          items: rows.map((j) => serializeJob(j, { includeApplicationCount: true })),
          paginated: false,
        };
      }

      const page = filters.page ?? 1;
      const limit = filters.limit ?? 50;
      const skip = (page - 1) * limit;

      const [total, rows] = await Promise.all([
        prisma.job.count({ where }),
        prisma.job.findMany({ where, orderBy, skip, take: limit, include: JOB_INCLUDE }),
      ]);

      return {
        items: rows.map((j) => serializeJob(j, { includeApplicationCount: true })),
        paginated: true,
        ...buildPaginationMeta(total, page, limit),
      };
    } catch (error) {
      logger.error('JobsService.list failed', { error: error.message });
      throw error;
    }
  },

  async getById(auth, id) {
    try {
      const job = await prisma.job.findFirst({
        where: { id },
        include: JOB_INCLUDE,
      });
      if (!job) throw new NotFoundError('Job', id);

      if (auth.userRole !== 'ADMIN' && job.status !== 'ACTIVE') {
        throw new NotFoundError('Job', id);
      }

      return serializeJob(job, { includeApplicationCount: true });
    } catch (error) {
      logger.error('JobsService.getById failed', { id, error: error.message });
      throw error;
    }
  },

  async create(adminId, data) {
    try {
      const job = await prisma.job.create({
        data: {
          ...JobsService._pickJobData(data),
          createdById: adminId,
          status: data.status ?? 'DRAFT',
        },
        include: JOB_INCLUDE,
      });
      return serializeJob(job, { includeApplicationCount: true });
    } catch (error) {
      logger.error('JobsService.create failed', { error: error.message });
      throw error;
    }
  },

  async update(id, data) {
    try {
      const existing = await prisma.job.findFirst({ where: { id } });
      if (!existing) throw new NotFoundError('Job', id);

      const job = await prisma.job.update({
        where: { id },
        data: JobsService._pickJobData(data),
        include: JOB_INCLUDE,
      });
      return serializeJob(job, { includeApplicationCount: true });
    } catch (error) {
      logger.error('JobsService.update failed', { id, error: error.message });
      throw error;
    }
  },

  async apply(auth, jobId, data) {
    try {
      const job = await prisma.job.findFirst({ where: { id: jobId, status: 'ACTIVE' } });
      if (!job) throw new NotFoundError('Job', jobId);

      if (job.deadline && job.deadline < new Date()) {
        throw new BadRequestError('Job application deadline has passed');
      }

      let studentId = null;
      let applicantName;
      let applicantEmail;
      let applicantPhone = data.applicantPhone?.trim() ?? null;

      if (auth.userId && auth.userRole === 'STUDENT') {
        const user = await prisma.user.findUnique({
          where: { id: auth.userId },
          include: { studentProfile: { select: { fullName: true, phone: true } } },
        });
        if (!user) throw new NotFoundError('User', auth.userId);

        studentId = auth.userId;
        applicantEmail = user.email.trim().toLowerCase();
        applicantName = (
          user.studentProfile?.fullName
          ?? user.displayName
          ?? user.email
        ).trim();
        if (!applicantPhone) {
          applicantPhone = user.studentProfile?.phone?.trim() ?? null;
        }
      } else {
        applicantName = data.applicantName?.trim();
        applicantEmail = data.applicantEmail?.trim().toLowerCase();
        if (!applicantName || !applicantEmail) {
          throw new BadRequestError('Full name and email are required to apply');
        }
      }

      const existing = await prisma.jobApplication.findUnique({
        where: { jobId_applicantEmail: { jobId, applicantEmail } },
      });
      if (existing) throw new ConflictError('You have already applied to this job');

      const app = await prisma.jobApplication.create({
        data: {
          jobId,
          studentId,
          applicantName,
          applicantEmail,
          applicantPhone,
          coverNote: data.coverNote?.trim() ?? null,
          resumeUrl: data.resumeUrl ?? null,
        },
        include: APPLICATION_INCLUDE,
      });

      return serializeJobApplication(app);
    } catch (error) {
      logger.error('JobsService.apply failed', { jobId, error: error.message });
      throw error;
    }
  },

  async listApplications(auth, filters) {
    try {
      const paginated = filters.paginated !== 'false';
      const where = {};

      if (auth.userRole === 'STUDENT') {
        where.studentId = auth.userId;
      } else if (auth.userRole === 'ADMIN') {
        if (filters.jobId) where.jobId = filters.jobId;
      } else if (filters.jobId) {
        where.jobId = filters.jobId;
      }

      if (filters.status) where.status = filters.status;

      const orderBy = { appliedAt: filters.sortOrder === 'asc' ? 'asc' : 'desc' };

      if (!paginated) {
        const rows = await prisma.jobApplication.findMany({
          where,
          orderBy,
          include: APPLICATION_INCLUDE,
        });
        return { items: rows.map(serializeJobApplication), paginated: false };
      }

      const page = filters.page ?? 1;
      const limit = filters.limit ?? 50;
      const skip = (page - 1) * limit;

      const [total, rows] = await Promise.all([
        prisma.jobApplication.count({ where }),
        prisma.jobApplication.findMany({
          where,
          orderBy,
          skip,
          take: limit,
          include: APPLICATION_INCLUDE,
        }),
      ]);

      return {
        items: rows.map(serializeJobApplication),
        paginated: true,
        ...buildPaginationMeta(total, page, limit),
      };
    } catch (error) {
      logger.error('JobsService.listApplications failed', { error: error.message });
      throw error;
    }
  },

  async updateApplication(id, data) {
    try {
      const app = await prisma.jobApplication.findFirst({ where: { id } });
      if (!app) throw new NotFoundError('Application', id);

      const updated = await prisma.jobApplication.update({
        where: { id },
        data: { status: data.status },
        include: APPLICATION_INCLUDE,
      });

      return serializeJobApplication(updated);
    } catch (error) {
      logger.error('JobsService.updateApplication failed', { id, error: error.message });
      throw error;
    }
  },

  _pickJobData(data) {
    const payload = {};
    const fields = [
      'title', 'company', 'description', 'requirements', 'jobType',
      'city', 'universityId', 'stipend', 'status', 'deadline',
    ];
    for (const key of fields) {
      if (data[key] !== undefined) {
        payload[key] = typeof data[key] === 'string' ? data[key].trim() : data[key];
      }
    }
    return payload;
  },
};

module.exports = JobsService;
