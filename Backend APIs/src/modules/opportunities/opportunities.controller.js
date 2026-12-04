'use strict';

const prisma = require('../../config/database');
const OpportunitiesService = require('./opportunities.service');
const ResponseTraits = require('../../core/traits/response.traits');
const {
  validate,
  idParamSchema,
  listOpportunitySchema,
  createOpportunitySchema,
  updateOpportunitySchema,
  createSubmissionSchema,
  reviewSubmissionSchema,
  listSubmissionSchema,
} = require('./opportunities.validator');
const { buildOpportunityFileUrl } = require('../../uploads/opportunity.multer');

function sendList(res, result) {
  if (!result.paginated) return ResponseTraits.success(res, result.items);
  return ResponseTraits.paginated(res, result.items, {
    total: result.total,
    page: result.page,
    limit: result.limit,
    totalPages: result.totalPages,
  });
}

async function buildAuthContext(req) {
  let universityId = null;
  if (req.userRole === 'STUDENT' && req.userId) {
    const profile = await prisma.studentProfile.findUnique({
      where: { userId: req.userId },
      select: { universityId: true },
    });
    universityId = profile?.universityId ?? null;
  }
  return {
    userId: req.userId,
    userRole: req.userRole,
    universityId,
  };
}

function applyUploadedFiles(body, files) {
  const data = { ...body };
  if (files?.attachment?.[0]) {
    data.attachmentUrl = buildOpportunityFileUrl(files.attachment[0].filename);
  }
  if (files?.coverImage?.[0]) {
    data.coverImageUrl = buildOpportunityFileUrl(files.coverImage[0].filename);
  }
  return data;
}

function parseTagsField(body) {
  if (body.tags === undefined || body.tags === null || body.tags === '') return body;
  if (Array.isArray(body.tags)) return body;
  try {
    const parsed = JSON.parse(body.tags);
    return { ...body, tags: Array.isArray(parsed) ? parsed : [] };
  } catch {
    return { ...body, tags: String(body.tags).split(',').map((t) => t.trim()).filter(Boolean) };
  }
}

const OpportunitiesController = {
  async list(req, res, next) {
    try {
      const filters = validate(listOpportunitySchema, req.query);
      const auth = await buildAuthContext(req);
      const result = await OpportunitiesService.list(auth, filters);
      return sendList(res, result);
    } catch (err) {
      next(err);
    }
  },

  async getById(req, res, next) {
    try {
      const { id } = validate(idParamSchema, req.params);
      const auth = await buildAuthContext(req);
      const data = await OpportunitiesService.getById(auth, id);
      return ResponseTraits.success(res, data);
    } catch (err) {
      next(err);
    }
  },

  async create(req, res, next) {
    try {
      const body = parseTagsField(validate(createOpportunitySchema, req.body));
      const payload = applyUploadedFiles(body, req.files);
      const data = await OpportunitiesService.create(req.userId, payload);
      return ResponseTraits.created(res, data, 'Opportunity created');
    } catch (err) {
      next(err);
    }
  },

  async update(req, res, next) {
    try {
      const { id } = validate(idParamSchema, req.params);
      const body = parseTagsField(validate(updateOpportunitySchema, req.body));
      const payload = applyUploadedFiles(body, req.files);
      const data = await OpportunitiesService.update(id, payload);
      return ResponseTraits.success(res, data, 'Opportunity updated');
    } catch (err) {
      next(err);
    }
  },

  async recordClick(req, res, next) {
    try {
      const { id } = validate(idParamSchema, req.params);
      const auth = await buildAuthContext(req);
      await OpportunitiesService.recordClick(id, auth);
      return ResponseTraits.success(res, { ok: true });
    } catch (err) {
      next(err);
    }
  },

  async recordDownload(req, res, next) {
    try {
      const { id } = validate(idParamSchema, req.params);
      const auth = await buildAuthContext(req);
      await OpportunitiesService.recordDownload(id, auth);
      return ResponseTraits.success(res, { ok: true });
    } catch (err) {
      next(err);
    }
  },

  async listSaved(req, res, next) {
    try {
      const filters = validate(listOpportunitySchema, req.query);
      const result = await OpportunitiesService.listSaved(req.userId, filters);
      return sendList(res, result);
    } catch (err) {
      next(err);
    }
  },

  async save(req, res, next) {
    try {
      const { id } = validate(idParamSchema, req.params);
      const data = await OpportunitiesService.save(id, req.userId);
      return ResponseTraits.success(res, data, 'Opportunity saved');
    } catch (err) {
      next(err);
    }
  },

  async unsave(req, res, next) {
    try {
      const { id } = validate(idParamSchema, req.params);
      const data = await OpportunitiesService.unsave(id, req.userId);
      return ResponseTraits.success(res, data, 'Opportunity removed from saved');
    } catch (err) {
      next(err);
    }
  },

  async createSubmission(req, res, next) {
    try {
      const body = validate(createSubmissionSchema, req.body);
      const data = await OpportunitiesService.createSubmission(req.userId, body);
      return ResponseTraits.created(res, data, 'Suggestion submitted');
    } catch (err) {
      next(err);
    }
  },

  async listSubmissions(req, res, next) {
    try {
      const filters = validate(listSubmissionSchema, req.query);
      const auth = await buildAuthContext(req);
      const result = await OpportunitiesService.listSubmissions(auth, filters);
      return sendList(res, result);
    } catch (err) {
      next(err);
    }
  },

  async reviewSubmission(req, res, next) {
    try {
      const { id } = validate(idParamSchema, req.params);
      const body = validate(reviewSubmissionSchema, req.body);
      const data = await OpportunitiesService.reviewSubmission(id, req.userId, body);
      return ResponseTraits.success(res, data, 'Submission reviewed');
    } catch (err) {
      next(err);
    }
  },
};

module.exports = OpportunitiesController;
