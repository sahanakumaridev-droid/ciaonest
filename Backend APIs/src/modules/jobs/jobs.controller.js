'use strict';

const JobsService = require('./jobs.service');
const ResponseTraits = require('../../core/traits/response.traits');
const {
  validate,
  idParamSchema,
  listJobSchema,
  createJobSchema,
  updateJobSchema,
  applyJobSchema,
  applyJobMultipartSchema,
  updateApplicationSchema,
  listApplicationSchema,
} = require('./jobs.validator');
const { buildResumeUrl } = require('../../uploads/resume.multer');
const { BadRequestError } = require('../../core/traits/error.traits');

function sendList(res, result) {
  if (!result.paginated) return ResponseTraits.success(res, result.items);
  return ResponseTraits.paginated(res, result.items, {
    total: result.total,
    page: result.page,
    limit: result.limit,
    totalPages: result.totalPages,
  });
}

const JobsController = {
  async list(req, res, next) {
    try {
      const filters = validate(listJobSchema, req.query);
      const auth = { userRole: req.userRole ?? 'GUEST' };
      const result = await JobsService.list(auth, filters);
      return sendList(res, result);
    } catch (err) {
      next(err);
    }
  },

  async getById(req, res, next) {
    try {
      const { id } = validate(idParamSchema, req.params);
      const auth = { userRole: req.userRole ?? 'GUEST' };
      const data = await JobsService.getById(auth, id);
      return ResponseTraits.success(res, data);
    } catch (err) {
      next(err);
    }
  },

  async create(req, res, next) {
    try {
      const body = validate(createJobSchema, req.body);
      const data = await JobsService.create(req.userId, body);
      return ResponseTraits.created(res, data, 'Job created');
    } catch (err) {
      next(err);
    }
  },

  async update(req, res, next) {
    try {
      const { id } = validate(idParamSchema, req.params);
      const body = validate(updateJobSchema, req.body);
      const data = await JobsService.update(id, body);
      return ResponseTraits.success(res, data, 'Job updated');
    } catch (err) {
      next(err);
    }
  },

  async apply(req, res, next) {
    try {
      const { id } = validate(idParamSchema, req.params);
      const isMultipart = Boolean(req.file);
      const parsed = validate(
        isMultipart ? applyJobMultipartSchema : applyJobSchema,
        req.body,
      );
      const resumeUrl = req.file ? buildResumeUrl(req.file.filename) : (parsed.resumeUrl ?? null);
      if (!resumeUrl) {
        throw new BadRequestError('CV is required to apply for this job');
      }
      const data = await JobsService.apply(
        { userId: req.userId, userRole: req.userRole },
        id,
        {
          coverNote: parsed.coverNote,
          resumeUrl,
          applicantName: parsed.applicantName,
          applicantEmail: parsed.applicantEmail,
          applicantPhone: parsed.applicantPhone,
        },
      );
      return ResponseTraits.created(res, data, 'Application submitted');
    } catch (err) {
      next(err);
    }
  },

  async listApplications(req, res, next) {
    try {
      const filters = validate(listApplicationSchema, req.query);
      const result = await JobsService.listApplications(
        { userId: req.userId, userRole: req.userRole },
        filters,
      );
      return sendList(res, result);
    } catch (err) {
      next(err);
    }
  },

  async updateApplication(req, res, next) {
    try {
      const { id } = validate(idParamSchema, req.params);
      const body = validate(updateApplicationSchema, req.body);
      const data = await JobsService.updateApplication(id, body);
      return ResponseTraits.success(res, data, 'Application updated');
    } catch (err) {
      next(err);
    }
  },
};

module.exports = JobsController;
