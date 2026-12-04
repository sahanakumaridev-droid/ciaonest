'use strict';

const LandlordsService = require('./landlords.service');
const ResponseTraits = require('../../core/traits/response.traits');
const {
  validate,
  userIdParamSchema,
  listLandlordSchema,
  updateLandlordProfileSchema,
  rejectVerificationSchema,
  uploadDocumentsSchema,
  userStatusSchema,
} = require('./landlords.validator');

function sendList(res, result) {
  if (!result.paginated) return ResponseTraits.success(res, result.items);
  return ResponseTraits.paginated(res, result.items, {
    total: result.total,
    page: result.page,
    limit: result.limit,
    totalPages: result.totalPages,
  });
}

const LandlordsController = {
  /** GET /landlords/me/overview — landlord dashboard */
  async getDashboardOverview(req, res, next) {
    try {
      const data = await LandlordsService.getDashboardOverview(req.userId);
      return ResponseTraits.success(res, data);
    } catch (err) {
      next(err);
    }
  },

  /** GET /landlords/me */
  async getMe(req, res, next) {
    try {
      const data = await LandlordsService.getMyProfile(req.userId);
      return ResponseTraits.success(res, data);
    } catch (err) {
      next(err);
    }
  },

  /** PATCH /landlords/me */
  async updateMe(req, res, next) {
    try {
      const body = validate(updateLandlordProfileSchema, req.body);
      const data = await LandlordsService.updateMyProfile(req.userId, body);
      return ResponseTraits.success(res, data, 'Profile updated');
    } catch (err) {
      next(err);
    }
  },

  /** POST /landlords/me/documents — CNIC upload */
  async uploadDocuments(req, res, next) {
    try {
      const body = validate(uploadDocumentsSchema, req.body);
      const data = await LandlordsService.uploadDocuments(req.userId, req.files ?? {}, body);
      return ResponseTraits.success(res, data, 'Profile documents submitted for review');
    } catch (err) {
      next(err);
    }
  },

  /** POST /landlords/me/avatar */
  async uploadAvatar(req, res, next) {
    try {
      const data = await LandlordsService.uploadAvatar(req.userId, req.file);
      return ResponseTraits.success(res, data, 'Avatar updated');
    } catch (err) {
      next(err);
    }
  },

  /** GET /landlords — admin */
  async list(req, res, next) {
    try {
      const filters = validate(listLandlordSchema, req.query);
      const result = await LandlordsService.list(filters);
      return sendList(res, result);
    } catch (err) {
      next(err);
    }
  },

  /** GET /landlords/:id — admin */
  async getById(req, res, next) {
    try {
      const { id } = validate(userIdParamSchema, req.params);
      const data = await LandlordsService.getByUserId(id);
      return ResponseTraits.success(res, data);
    } catch (err) {
      next(err);
    }
  },

  async updateStatus(req, res, next) {
    try {
      const { id } = validate(userIdParamSchema, req.params);
      const { status } = validate(userStatusSchema, req.body);
      const data = await LandlordsService.updateUserStatus(id, status);
      return ResponseTraits.success(res, data, 'Landlord status updated');
    } catch (err) {
      next(err);
    }
  },

  /** DELETE /landlords/:id — admin hard delete */
  async hardDelete(req, res, next) {
    try {
      const { id } = validate(userIdParamSchema, req.params);
      await LandlordsService.hardDelete(id);
      return ResponseTraits.success(res, null, 'Landlord permanently deleted');
    } catch (err) {
      next(err);
    }
  },

  /** POST /landlords/:id/verification/approve — admin */
  async approveVerification(req, res, next) {
    try {
      const { id } = validate(userIdParamSchema, req.params);
      const data = await LandlordsService.approveVerification(id);
      return ResponseTraits.success(res, data, 'Landlord verified');
    } catch (err) {
      next(err);
    }
  },

  /** POST /landlords/:id/verification/reject — admin */
  async rejectVerification(req, res, next) {
    try {
      const { id } = validate(userIdParamSchema, req.params);
      const { rejectionReason } = validate(rejectVerificationSchema, req.body);
      const data = await LandlordsService.rejectVerification(id, rejectionReason);
      return ResponseTraits.success(res, data, 'Verification rejected');
    } catch (err) {
      next(err);
    }
  },
};

module.exports = LandlordsController;
