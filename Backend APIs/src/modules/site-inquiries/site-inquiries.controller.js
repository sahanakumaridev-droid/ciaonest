'use strict';

const ResponseTraits = require('../../core/traits/response.traits');
const SiteInquiriesService = require('./site-inquiries.service');
const {
  validate,
  idParamSchema,
  listSiteInquirySchema,
  createSiteInquirySchema,
  updateSiteInquirySchema,
} = require('./site-inquiries.validator');

function sendList(res, result) {
  if (!result.paginated) return ResponseTraits.success(res, result.items);
  return ResponseTraits.paginated(res, result.items, {
    page: result.page,
    limit: result.limit,
    total: result.total,
    totalPages: result.totalPages,
  });
}

const SiteInquiriesController = {
  async create(req, res, next) {
    try {
      const body = validate(createSiteInquirySchema, req.body);
      const data = await SiteInquiriesService.create(body);
      return ResponseTraits.created(res, data, 'Inquiry submitted');
    } catch (err) {
      next(err);
    }
  },

  async list(req, res, next) {
    try {
      const filters = validate(listSiteInquirySchema, req.query);
      const result = await SiteInquiriesService.list(filters);
      return sendList(res, result);
    } catch (err) {
      next(err);
    }
  },

  async getById(req, res, next) {
    try {
      const { id } = validate(idParamSchema, req.params);
      const data = await SiteInquiriesService.getById(id);
      return ResponseTraits.success(res, data);
    } catch (err) {
      next(err);
    }
  },

  async updateStatus(req, res, next) {
    try {
      const { id } = validate(idParamSchema, req.params);
      const body = validate(updateSiteInquirySchema, req.body);
      const data = await SiteInquiriesService.updateStatus(id, body.status);
      return ResponseTraits.success(res, data, 'Inquiry updated');
    } catch (err) {
      next(err);
    }
  },
};

module.exports = SiteInquiriesController;
