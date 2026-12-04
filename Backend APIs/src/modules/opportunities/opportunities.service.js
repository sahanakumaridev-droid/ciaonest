'use strict';

const prisma = require('../../config/database');
const { serializeOpportunity, serializeOpportunitySubmission } = require('../../core/utils/opportunity.serializer');
const { buildPaginationMeta } = require('../../core/helpers/pagination.helper');
const {
  notifyStudentsOpportunityPublished,
  notifyStudentSubmissionReviewed,
} = require('../../core/helpers/opportunity-notification.helper');
const logger = require('../../config/logger');
const {
  NotFoundError,
  BadRequestError,
  ConflictError,
} = require('../../core/traits/error.traits');

const OPPORTUNITY_INCLUDE = {
  university: { select: { id: true, name: true, shortName: true, slug: true } },
  _count: { select: { saves: true } },
};

function activeStudentWhere() {
  const now = new Date();
  const clauses = [
    { status: 'ACTIVE' },
    { OR: [{ startsAt: null }, { startsAt: { lte: now } }] },
    { OR: [{ expiresAt: null }, { expiresAt: { gte: now } }] },
  ];
  return { AND: clauses };
}

function buildStudentVisibilityWhere(auth) {
  const clauses = [...activeStudentWhere().AND];
  if (auth.universityId) {
    clauses.push({
      OR: [{ universityId: null }, { universityId: auth.universityId }],
    });
  }
  return { AND: clauses };
}

const OpportunitiesService = {
  async list(auth, filters) {
    try {
      const paginated = filters.paginated !== 'false';
      const where = {};

      if (auth.userRole === 'STUDENT') {
        Object.assign(where, buildStudentVisibilityWhere(auth));
      } else if (auth.userRole === 'ADMIN') {
        if (filters.status) where.status = filters.status;
      } else {
        throw new BadRequestError('Unauthorized');
      }

      if (filters.category) where.category = filters.category;
      if (filters.universityId) where.universityId = filters.universityId;
      if (filters.city) where.city = { contains: filters.city };
      if (filters.pinned === 'true') where.isPinned = true;

      if (filters.search?.trim()) {
        const term = filters.search.trim();
        where.AND = [
          ...(where.AND ? (Array.isArray(where.AND) ? where.AND : [where.AND]) : []),
          {
            OR: [
              { title: { contains: term } },
              { summary: { contains: term } },
              { provider: { contains: term } },
            ],
          },
        ];
      }

      const orderBy = [
        { isPinned: 'desc' },
        { sortOrder: 'asc' },
        { createdAt: filters.sortOrder === 'asc' ? 'asc' : 'desc' },
      ];

      const include = { ...OPPORTUNITY_INCLUDE };
      if (auth.userRole === 'STUDENT' && auth.userId) {
        include.saves = {
          where: { studentId: auth.userId },
          select: { studentId: true },
        };
      }

      if (!paginated) {
        const rows = await prisma.studentOpportunity.findMany({ where, orderBy, include });
        return {
          items: rows.map((r) => serializeOpportunity(r, {
            includeSaved: auth.userRole === 'STUDENT',
            includeStats: auth.userRole === 'ADMIN',
            userRole: auth.userRole,
          })),
          paginated: false,
        };
      }

      const page = filters.page ?? 1;
      const limit = filters.limit ?? 20;
      const skip = (page - 1) * limit;

      const [total, rows] = await Promise.all([
        prisma.studentOpportunity.count({ where }),
        prisma.studentOpportunity.findMany({ where, orderBy, skip, take: limit, include }),
      ]);

      return {
        items: rows.map((r) => serializeOpportunity(r, {
          includeSaved: auth.userRole === 'STUDENT',
          includeStats: auth.userRole === 'ADMIN',
          userRole: auth.userRole,
        })),
        paginated: true,
        ...buildPaginationMeta(total, page, limit),
      };
    } catch (error) {
      logger.error('OpportunitiesService.list failed', { error: error.message });
      throw error;
    }
  },

  async getById(auth, id) {
    try {
      const include = { ...OPPORTUNITY_INCLUDE };
      if (auth.userRole === 'STUDENT' && auth.userId) {
        include.saves = {
          where: { studentId: auth.userId },
          select: { studentId: true },
        };
      }

      const row = await prisma.studentOpportunity.findFirst({
        where: { id },
        include,
      });
      if (!row) throw new NotFoundError('Opportunity', id);

      if (auth.userRole === 'STUDENT') {
        const visible = buildStudentVisibilityWhere(auth);
        const allowed = await prisma.studentOpportunity.findFirst({
          where: { id, ...visible },
        });
        if (!allowed) throw new NotFoundError('Opportunity', id);

        await prisma.studentOpportunity.update({
          where: { id },
          data: { viewCount: { increment: 1 } },
        });
        row.viewCount += 1;
      } else if (auth.userRole !== 'ADMIN') {
        throw new NotFoundError('Opportunity', id);
      }

      return serializeOpportunity(row, {
        includeSaved: auth.userRole === 'STUDENT',
        includeStats: auth.userRole === 'ADMIN',
        userRole: auth.userRole,
      });
    } catch (error) {
      logger.error('OpportunitiesService.getById failed', { id, error: error.message });
      throw error;
    }
  },

  async create(adminId, data) {
    try {
      const row = await prisma.studentOpportunity.create({
        data: {
          ...OpportunitiesService._pickData(data),
          createdById: adminId,
          status: data.status ?? 'DRAFT',
        },
        include: OPPORTUNITY_INCLUDE,
      });

      if (row.status === 'ACTIVE') {
        await notifyStudentsOpportunityPublished(row);
      }

      return serializeOpportunity(row, { includeStats: true, userRole: 'ADMIN' });
    } catch (error) {
      logger.error('OpportunitiesService.create failed', { error: error.message });
      throw error;
    }
  },

  async update(id, data, options = {}) {
    try {
      const existing = await prisma.studentOpportunity.findFirst({ where: { id } });
      if (!existing) throw new NotFoundError('Opportunity', id);

      const wasActive = existing.status === 'ACTIVE';
      const row = await prisma.studentOpportunity.update({
        where: { id },
        data: OpportunitiesService._pickData(data),
        include: OPPORTUNITY_INCLUDE,
      });

      const becameActive = !wasActive && row.status === 'ACTIVE';
      if (becameActive && options.notifyOnPublish !== false) {
        await notifyStudentsOpportunityPublished(row);
      }

      return serializeOpportunity(row, { includeStats: true, userRole: 'ADMIN' });
    } catch (error) {
      logger.error('OpportunitiesService.update failed', { id, error: error.message });
      throw error;
    }
  },

  async recordClick(id, auth) {
    const visible = buildStudentVisibilityWhere(auth);
    const row = await prisma.studentOpportunity.findFirst({ where: { id, ...visible } });
    if (!row) throw new NotFoundError('Opportunity', id);
    await prisma.studentOpportunity.update({
      where: { id },
      data: { clickCount: { increment: 1 } },
    });
    return { ok: true };
  },

  async recordDownload(id, auth) {
    const visible = buildStudentVisibilityWhere(auth);
    const row = await prisma.studentOpportunity.findFirst({ where: { id, ...visible } });
    if (!row) throw new NotFoundError('Opportunity', id);
    await prisma.studentOpportunity.update({
      where: { id },
      data: { downloadCount: { increment: 1 } },
    });
    return { ok: true };
  },

  async listSaved(studentId, filters) {
    const paginated = filters.paginated !== 'false';
    const where = { studentId };

    if (!paginated) {
      const rows = await prisma.savedOpportunity.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        include: {
          opportunity: {
            include: {
              ...OPPORTUNITY_INCLUDE,
              saves: { where: { studentId }, select: { studentId: true } },
            },
          },
        },
      });
      return {
        items: rows
          .map((r) => r.opportunity)
          .filter((o) => o && o.status === 'ACTIVE')
          .map((o) => serializeOpportunity(o, { includeSaved: true })),
        paginated: false,
      };
    }

    const page = filters.page ?? 1;
    const limit = filters.limit ?? 20;
    const skip = (page - 1) * limit;

    const [total, rows] = await Promise.all([
      prisma.savedOpportunity.count({ where }),
      prisma.savedOpportunity.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        include: {
          opportunity: {
            include: {
              ...OPPORTUNITY_INCLUDE,
              saves: { where: { studentId }, select: { studentId: true } },
            },
          },
        },
      }),
    ]);

    const items = rows
      .map((r) => r.opportunity)
      .filter(Boolean)
      .map((o) => serializeOpportunity(o, { includeSaved: true }));

    return {
      items,
      paginated: true,
      ...buildPaginationMeta(total, page, limit),
    };
  },

  async save(opportunityId, studentId) {
    const visible = activeStudentWhere();
    const row = await prisma.studentOpportunity.findFirst({
      where: { id: opportunityId, ...visible },
    });
    if (!row) throw new NotFoundError('Opportunity', opportunityId);

    const existing = await prisma.savedOpportunity.findUnique({
      where: { studentId_opportunityId: { studentId, opportunityId } },
    });
    if (!existing) {
      await prisma.savedOpportunity.create({
        data: { studentId, opportunityId },
      });
    }
    return { saved: true };
  },

  async unsave(opportunityId, studentId) {
    await prisma.savedOpportunity.deleteMany({
      where: { studentId, opportunityId },
    });
    return { saved: false };
  },

  async createSubmission(studentId, data) {
    const sub = await prisma.opportunitySubmission.create({
      data: {
        studentId,
        title: data.title.trim(),
        category: data.category,
        summary: data.summary.trim(),
        description: data.description,
        externalUrl: data.externalUrl ?? null,
      },
      include: {
        student: {
          select: {
            id: true,
            email: true,
            studentProfile: { select: { fullName: true } },
          },
        },
      },
    });
    return serializeOpportunitySubmission(sub);
  },

  async listSubmissions(auth, filters) {
    const paginated = filters.paginated !== 'false';
    const where = {};

    if (auth.userRole === 'STUDENT') {
      where.studentId = auth.userId;
    } else if (filters.status) {
      where.status = filters.status;
    }

    const orderBy = { createdAt: filters.sortOrder === 'asc' ? 'asc' : 'desc' };
    const include = {
      student: {
        select: {
          id: true,
          email: true,
          studentProfile: { select: { fullName: true } },
        },
      },
      opportunity: { include: OPPORTUNITY_INCLUDE },
    };

    if (!paginated) {
      const rows = await prisma.opportunitySubmission.findMany({ where, orderBy, include });
      return { items: rows.map(serializeOpportunitySubmission), paginated: false };
    }

    const page = filters.page ?? 1;
    const limit = filters.limit ?? 20;
    const skip = (page - 1) * limit;

    const [total, rows] = await Promise.all([
      prisma.opportunitySubmission.count({ where }),
      prisma.opportunitySubmission.findMany({ where, orderBy, skip, take: limit, include }),
    ]);

    return {
      items: rows.map(serializeOpportunitySubmission),
      paginated: true,
      ...buildPaginationMeta(total, page, limit),
    };
  },

  async reviewSubmission(id, adminId, data) {
    const sub = await prisma.opportunitySubmission.findFirst({
      where: { id },
      include: {
        student: {
          select: {
            id: true,
            email: true,
            studentProfile: { select: { fullName: true, universityId: true } },
          },
        },
      },
    });
    if (!sub) throw new NotFoundError('Submission', id);
    if (sub.status !== 'PENDING') {
      throw new ConflictError('This submission has already been reviewed');
    }

    if (data.status === 'APPROVED') {
      const opportunity = await prisma.studentOpportunity.create({
        data: {
          title: sub.title,
          category: sub.category,
          summary: sub.summary,
          description: sub.description,
          externalUrl: sub.externalUrl,
          provider: sub.student.studentProfile?.fullName ?? 'Student suggestion',
          status: 'ACTIVE',
          universityId: sub.student.studentProfile?.universityId ?? null,
          createdById: adminId,
        },
        include: OPPORTUNITY_INCLUDE,
      });

      const updated = await prisma.opportunitySubmission.update({
        where: { id },
        data: {
          status: 'APPROVED',
          adminNote: data.adminNote?.trim() ?? null,
          opportunityId: opportunity.id,
          reviewedById: adminId,
          reviewedAt: new Date(),
        },
        include: {
          student: {
            select: {
              id: true,
              email: true,
              studentProfile: { select: { fullName: true } },
            },
          },
          opportunity: { include: OPPORTUNITY_INCLUDE },
        },
      });

      await notifyStudentsOpportunityPublished(opportunity);
      await notifyStudentSubmissionReviewed(sub.studentId, updated, 'APPROVED');
      return serializeOpportunitySubmission(updated);
    }

    const updated = await prisma.opportunitySubmission.update({
      where: { id },
      data: {
        status: 'REJECTED',
        adminNote: data.adminNote?.trim() ?? null,
        reviewedById: adminId,
        reviewedAt: new Date(),
      },
      include: {
        student: {
          select: {
            id: true,
            email: true,
            studentProfile: { select: { fullName: true } },
          },
        },
        opportunity: { include: OPPORTUNITY_INCLUDE },
      },
    });

    await notifyStudentSubmissionReviewed(sub.studentId, updated, 'REJECTED');
    return serializeOpportunitySubmission(updated);
  },

  _pickData(data) {
    const payload = {};
    const fields = [
      'title', 'category', 'summary', 'description', 'provider',
      'externalUrl', 'attachmentUrl', 'coverImageUrl', 'tags',
      'status', 'isPinned', 'startsAt', 'expiresAt', 'universityId', 'city', 'sortOrder',
    ];
    for (const key of fields) {
      if (data[key] !== undefined) {
        if (typeof data[key] === 'string') {
          payload[key] = data[key].trim();
        } else {
          payload[key] = data[key];
        }
      }
    }
    return payload;
  },
};

module.exports = OpportunitiesService;
