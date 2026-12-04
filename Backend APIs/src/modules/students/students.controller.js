'use strict';

const StudentsService = require('./students.service');
const ResponseTraits = require('../../core/traits/response.traits');
const {
  validate,
  userIdParamSchema,
  listStudentSchema,
  updateStudentProfileSchema,
  userStatusSchema,
} = require('./students.validator');

function sendList(res, result) {
  if (!result.paginated) return ResponseTraits.success(res, result.items);
  return ResponseTraits.paginated(res, result.items, {
    total: result.total,
    page: result.page,
    limit: result.limit,
    totalPages: result.totalPages,
  });
}

const StudentsController = {
  /** GET /students/me */
  async getMe(req, res, next) {
    try {
      const data = await StudentsService.getMyProfile(req.userId);
      return ResponseTraits.success(res, data);
    } catch (err) {
      next(err);
    }
  },

  /** PATCH /students/me */
  async updateMe(req, res, next) {
    try {
      const body = validate(updateStudentProfileSchema, req.body);
      const data = await StudentsService.updateMyProfile(req.userId, body);
      return ResponseTraits.success(res, data, 'Profile updated');
    } catch (err) {
      next(err);
    }
  },

  /** GET /students — admin */
  async list(req, res, next) {
    try {
      const filters = validate(listStudentSchema, req.query);
      const result = await StudentsService.list(filters);
      return sendList(res, result);
    } catch (err) {
      next(err);
    }
  },

  /** GET /students/:id — admin (user id) */
  async getById(req, res, next) {
    try {
      const { id } = validate(userIdParamSchema, req.params);
      const data = await StudentsService.getByUserId(id);
      return ResponseTraits.success(res, data);
    } catch (err) {
      next(err);
    }
  },

  async updateStatus(req, res, next) {
    try {
      const { id } = validate(userIdParamSchema, req.params);
      const { status } = validate(userStatusSchema, req.body);
      const data = await StudentsService.updateUserStatus(id, status);
      return ResponseTraits.success(res, data, 'Student status updated');
    } catch (err) {
      next(err);
    }
  },
};

module.exports = StudentsController;
