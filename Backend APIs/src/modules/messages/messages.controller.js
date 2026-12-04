'use strict';

const MessagesService = require('./messages.service');
const ResponseTraits = require('../../core/traits/response.traits');
const {
  validate,
  threadIdParamSchema,
  listThreadSchema,
  createThreadSchema,
  openThreadSchema,
  sendMessageSchema,
  sendMessageMultipartSchema,
} = require('./messages.validator');
const { buildMessageMediaUrl, mediaTypeFromMime } = require('../../uploads/message.multer');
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

const MessagesController = {
  async listThreads(req, res, next) {
    try {
      const filters = validate(listThreadSchema, req.query);
      const result = req.userRole === 'ADMIN'
        ? await MessagesService.listThreadsAdmin(filters)
        : await MessagesService.listThreads(req.userId, filters);
      return sendList(res, result);
    } catch (err) {
      next(err);
    }
  },

  async createThread(req, res, next) {
    try {
      const body = validate(createThreadSchema, req.body);
      const data = await MessagesService.createThread(req.userId, body);
      return ResponseTraits.created(res, data, data.isNew ? 'Thread created' : 'Thread opened');
    } catch (err) {
      next(err);
    }
  },

  async openThread(req, res, next) {
    try {
      const body = validate(openThreadSchema, req.body);
      const data = await MessagesService.openThread(req.userId, body);
      return ResponseTraits.success(res, data, 'Thread opened');
    } catch (err) {
      next(err);
    }
  },

  async getThread(req, res, next) {
    try {
      const { id } = validate(threadIdParamSchema, req.params);
      const data = req.userRole === 'ADMIN'
        ? await MessagesService.getThreadAdmin(id)
        : await MessagesService.getThread(req.userId, id);
      return ResponseTraits.success(res, data);
    } catch (err) {
      next(err);
    }
  },

  async sendMessage(req, res, next) {
    try {
      const { id } = validate(threadIdParamSchema, req.params);
      const isMultipart = Boolean(req.file);
      const parsed = validate(
        isMultipart ? sendMessageMultipartSchema : sendMessageSchema,
        req.body,
      );
      const body = parsed.body?.trim() ?? '';

      if (!body && !req.file) {
        throw new BadRequestError('Message body or attachment is required');
      }

      let mediaUrl;
      let mediaType;
      if (req.file) {
        mediaUrl = buildMessageMediaUrl(req.file.filename);
        mediaType = mediaTypeFromMime(req.file.mimetype);
      }

      const data = await MessagesService.sendMessage(req.userId, id, {
        body: body || null,
        mediaUrl,
        mediaType,
        fileName: req.file?.originalname ?? null,
      });
      return ResponseTraits.created(res, data, 'Message sent');
    } catch (err) {
      next(err);
    }
  },

  async markRead(req, res, next) {
    try {
      const { id } = validate(threadIdParamSchema, req.params);
      const data = await MessagesService.markRead(req.userId, id);
      return ResponseTraits.success(res, data, 'Thread marked as read');
    } catch (err) {
      next(err);
    }
  },
};

module.exports = MessagesController;
