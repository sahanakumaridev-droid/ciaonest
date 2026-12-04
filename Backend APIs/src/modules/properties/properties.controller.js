'use strict';

const PropertiesService = require('./properties.service');
const ResponseTraits = require('../../core/traits/response.traits');
const { BadRequestError } = require('../../core/traits/error.traits');
const {
  validate,
  idParamSchema,
  slugParamSchema,
  mediaIdParamSchema,
  listPropertySchema,
  createPropertySchema,
  updatePropertySchema,
  rejectPropertySchema,
  featurePropertySchema,
  reportPropertySchema,
  reportStudentParamSchema,
  analyticsQuerySchema,
  reorderMediaSchema,
} = require('./properties.validator');

function authContext(req) {
  return {
    userId: req.userId,
    userRole: req.userRole,
  };
}

function sendList(res, result) {
  if (!result.paginated) {
    return ResponseTraits.success(res, result.items);
  }
  return ResponseTraits.paginated(res, result.items, {
    total: result.total,
    page: result.page,
    limit: result.limit,
    totalPages: result.totalPages,
  });
}

const PropertiesController = {
  /** GET /properties */
  async list(req, res, next) {
    try {
      const filters = validate(listPropertySchema, req.query);
      const result = await PropertiesService.list(authContext(req), filters);
      return sendList(res, result);
    } catch (err) {
      next(err);
    }
  },

  /** GET /properties/saved — student */
  async listSaved(req, res, next) {
    try {
      const filters = validate(listPropertySchema, req.query);
      const result = await PropertiesService.listSaved(authContext(req), filters);
      return sendList(res, result);
    } catch (err) {
      next(err);
    }
  },

  /** GET /properties/slug/:slug */
  async getBySlug(req, res, next) {
    try {
      const { slug } = validate(slugParamSchema, req.params);
      const data = await PropertiesService.getBySlug(slug, authContext(req));
      return ResponseTraits.success(res, data);
    } catch (err) {
      next(err);
    }
  },

  /** GET /properties/:id */
  async getById(req, res, next) {
    try {
      const { id } = validate(idParamSchema, req.params);
      const data = await PropertiesService.getById(id, authContext(req));
      return ResponseTraits.success(res, data);
    } catch (err) {
      next(err);
    }
  },

  /** POST /properties — landlord */
  async create(req, res, next) {
    try {
      const body = validate(createPropertySchema, req.body);
      const data = await PropertiesService.create(body, req.userId);
      return ResponseTraits.created(res, data, 'Listing created as draft');
    } catch (err) {
      next(err);
    }
  },

  /** PATCH /properties/:id */
  async update(req, res, next) {
    try {
      const { id } = validate(idParamSchema, req.params);
      const body = validate(updatePropertySchema, req.body);
      const data = await PropertiesService.update(id, body, authContext(req));
      return ResponseTraits.success(res, data, 'Listing updated');
    } catch (err) {
      next(err);
    }
  },

  /** DELETE /properties/:id */
  async remove(req, res, next) {
    try {
      const { id } = validate(idParamSchema, req.params);
      await PropertiesService.remove(id, authContext(req));
      return ResponseTraits.noContent(res);
    } catch (err) {
      next(err);
    }
  },

  /** POST /properties/:id/submit — landlord */
  async submit(req, res, next) {
    try {
      const { id } = validate(idParamSchema, req.params);
      const data = await PropertiesService.submit(id, req.userId);
      return ResponseTraits.success(res, data, 'Listing submitted for approval');
    } catch (err) {
      next(err);
    }
  },

  /** POST /properties/:id/media — landlord */
  async uploadMedia(req, res, next) {
    try {
      const { id } = validate(idParamSchema, req.params);
      if (!req.files?.length) {
        throw new BadRequestError('Upload at least one image (field: images)');
      }
      const data = await PropertiesService.addMedia(id, req.files, req.userId);
      return ResponseTraits.success(res, data, 'Images uploaded');
    } catch (err) {
      next(err);
    }
  },

  /** DELETE /properties/:id/media/:mediaId — landlord */
  async deleteMedia(req, res, next) {
    try {
      const { id, mediaId } = validate(mediaIdParamSchema, req.params);
      await PropertiesService.removeMedia(id, mediaId, req.userId);
      return ResponseTraits.noContent(res);
    } catch (err) {
      next(err);
    }
  },

  /** POST /properties/:id/video — landlord */
  async uploadVideo(req, res, next) {
    try {
      const { id } = validate(idParamSchema, req.params);
      if (!req.files?.length) {
        throw new BadRequestError('Upload at least one video (field: videos)');
      }
      const data = await PropertiesService.addVideos(id, req.files, req.userId);
      return ResponseTraits.success(res, data, 'Videos uploaded');
    } catch (err) {
      next(err);
    }
  },

  /** PATCH /properties/:id/media/order — landlord */
  async reorderMedia(req, res, next) {
    try {
      const { id } = validate(idParamSchema, req.params);
      const { mediaIds, type } = validate(reorderMediaSchema, req.body);
      const data = await PropertiesService.reorderMedia(id, mediaIds, type, req.userId);
      return ResponseTraits.success(
        res,
        data,
        type === 'VIDEO' ? 'Video order updated' : 'Photo order updated',
      );
    } catch (err) {
      next(err);
    }
  },

  /** POST /properties/:id/save — student */
  async save(req, res, next) {
    try {
      const { id } = validate(idParamSchema, req.params);
      const data = await PropertiesService.saveProperty(id, req.userId);
      return ResponseTraits.success(res, data, 'Property saved');
    } catch (err) {
      next(err);
    }
  },

  /** DELETE /properties/:id/save — student */
  async unsave(req, res, next) {
    try {
      const { id } = validate(idParamSchema, req.params);
      const data = await PropertiesService.unsaveProperty(id, req.userId);
      return ResponseTraits.success(res, data, 'Property removed from saved');
    } catch (err) {
      next(err);
    }
  },

  /** POST /properties/:id/approve — admin */
  async approve(req, res, next) {
    try {
      const { id } = validate(idParamSchema, req.params);
      const data = await PropertiesService.approve(id);
      return ResponseTraits.success(res, data, 'Listing approved');
    } catch (err) {
      next(err);
    }
  },

  /** POST /properties/:id/reject — admin */
  async reject(req, res, next) {
    try {
      const { id } = validate(idParamSchema, req.params);
      const { rejectionReason } = validate(rejectPropertySchema, req.body);
      const data = await PropertiesService.reject(id, rejectionReason);
      return ResponseTraits.success(res, data, 'Listing rejected');
    } catch (err) {
      next(err);
    }
  },

  /** POST /properties/:id/dismiss-report — admin */
  async dismissReport(req, res, next) {
    try {
      const { id } = validate(idParamSchema, req.params);
      const data = await PropertiesService.dismissReport(id);
      return ResponseTraits.success(res, data, 'Report dismissed; listing restored');
    } catch (err) {
      next(err);
    }
  },

  async listReportQueue(req, res, next) {
    try {
      const result = await PropertiesService.listReportQueue(authContext(req));
      return sendList(res, result);
    } catch (err) {
      next(err);
    }
  },

  async verifyPendingReport(req, res, next) {
    try {
      const { id, studentId } = validate(reportStudentParamSchema, req.params);
      const data = await PropertiesService.verifyPendingReport(id, studentId);
      return ResponseTraits.success(res, data, 'Report verified');
    } catch (err) {
      next(err);
    }
  },

  async dismissPendingReport(req, res, next) {
    try {
      const { id, studentId } = validate(reportStudentParamSchema, req.params);
      const data = await PropertiesService.dismissPendingReport(id, studentId);
      return ResponseTraits.success(res, data, 'Pending report dismissed');
    } catch (err) {
      next(err);
    }
  },

  /** PATCH /properties/:id/feature — admin */
  async feature(req, res, next) {
    try {
      const { id } = validate(idParamSchema, req.params);
      const { isFeatured } = validate(featurePropertySchema, req.body);
      const data = await PropertiesService.setFeatured(id, isFeatured);
      return ResponseTraits.success(res, data, 'Featured status updated');
    } catch (err) {
      next(err);
    }
  },

  /** POST /properties/:id/archive — landlord or admin */
  async archive(req, res, next) {
    try {
      const { id } = validate(idParamSchema, req.params);
      const data = await PropertiesService.archive(id, authContext(req));
      return ResponseTraits.success(res, data, 'Listing archived');
    } catch (err) {
      next(err);
    }
  },

  async analytics(req, res, next) {
    try {
      const { id } = validate(idParamSchema, req.params);
      const filters = validate(analyticsQuerySchema, req.query);
      const data = await PropertiesService.getAnalytics(id, authContext(req), filters);
      return ResponseTraits.success(res, data);
    } catch (err) {
      next(err);
    }
  },

  async report(req, res, next) {
    try {
      const { id } = validate(idParamSchema, req.params);
      const { reason } = validate(reportPropertySchema, req.body);
      const data = await PropertiesService.report(id, authContext(req), { reason });
      return ResponseTraits.success(
        res,
        data,
        'Report submitted. Our team will review it before any action is taken.',
      );
    } catch (err) {
      next(err);
    }
  },
};

module.exports = PropertiesController;
