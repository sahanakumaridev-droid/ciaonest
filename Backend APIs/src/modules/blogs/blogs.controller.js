'use strict';

const BlogsService = require('./blogs.service');
const ResponseTraits = require('../../core/traits/response.traits');
const {
  validate,
  idParamSchema,
  slugParamSchema,
  listBlogSchema,
  createBlogSchema,
  updateBlogSchema,
} = require('./blogs.validator');
const { buildBlogFileUrl } = require('../../uploads/blog.multer');

function sendList(res, result) {
  if (!result.paginated) return ResponseTraits.success(res, result.items);
  return ResponseTraits.paginated(res, result.items, {
    total: result.total,
    page: result.page,
    limit: result.limit,
    totalPages: result.totalPages,
  });
}

function applyUploadedFiles(body, files) {
  const data = { ...body };
  if (files?.coverImage?.[0]) {
    data.coverImageUrl = buildBlogFileUrl(files.coverImage[0].filename);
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
    return {
      ...body,
      tags: String(body.tags).split(',').map((t) => t.trim()).filter(Boolean),
    };
  }
}

function parseStructuredDataField(body) {
  if (body.structuredData === undefined || body.structuredData === null || body.structuredData === '') {
    return body;
  }
  if (typeof body.structuredData === 'object') return body;
  try {
    return { ...body, structuredData: JSON.parse(body.structuredData) };
  } catch {
    return { ...body, structuredData: null };
  }
}

function normalizeBody(raw) {
  return parseStructuredDataField(parseTagsField(raw));
}

const BlogsController = {
  async list(req, res, next) {
    try {
      const filters = validate(listBlogSchema, req.query);
      const isAdmin = req.userRole === 'ADMIN';
      const result = await BlogsService.list(filters, { isAdmin });
      return sendList(res, result);
    } catch (err) {
      next(err);
    }
  },

  async getById(req, res, next) {
    try {
      const { id } = validate(idParamSchema, req.params);
      const isAdmin = req.userRole === 'ADMIN';
      const data = await BlogsService.getById(id, { isAdmin });
      return ResponseTraits.success(res, data);
    } catch (err) {
      next(err);
    }
  },

  async getBySlug(req, res, next) {
    try {
      const { slug } = validate(slugParamSchema, req.params);
      const isAdmin = req.userRole === 'ADMIN';
      const data = await BlogsService.getBySlug(slug, { isAdmin });
      return ResponseTraits.success(res, data);
    } catch (err) {
      next(err);
    }
  },

  async create(req, res, next) {
    try {
      const body = validate(createBlogSchema, normalizeBody(req.body));
      const payload = applyUploadedFiles(body, req.files);
      const data = await BlogsService.create(req.userId, payload);
      return ResponseTraits.created(res, data, 'Blog created');
    } catch (err) {
      next(err);
    }
  },

  async update(req, res, next) {
    try {
      const { id } = validate(idParamSchema, req.params);
      const body = validate(updateBlogSchema, normalizeBody(req.body));
      const payload = applyUploadedFiles(body, req.files);
      const data = await BlogsService.update(id, payload);
      return ResponseTraits.success(res, data, 'Blog updated');
    } catch (err) {
      next(err);
    }
  },
};

module.exports = BlogsController;
