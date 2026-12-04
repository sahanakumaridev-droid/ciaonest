'use strict';

const BookingsService = require('./bookings.service');
const ResponseTraits = require('../../core/traits/response.traits');
const {
  validate,
  idParamSchema,
  listBookingSchema,
  createBookingSchema,
  updateBookingSchema,
  markBookedSchema,
} = require('./bookings.validator');

function sendList(res, result) {
  if (!result.paginated) return ResponseTraits.success(res, result.items);
  return ResponseTraits.paginated(res, result.items, {
    total: result.total,
    page: result.page,
    limit: result.limit,
    totalPages: result.totalPages,
  });
}

const BookingsController = {
  async list(req, res, next) {
    try {
      const filters = validate(listBookingSchema, req.query);
      const result = await BookingsService.list(
        { userId: req.userId, userRole: req.userRole },
        filters,
      );
      return sendList(res, result);
    } catch (err) {
      next(err);
    }
  },

  async getById(req, res, next) {
    try {
      const { id } = validate(idParamSchema, req.params);
      const data = await BookingsService.getById(
        { userId: req.userId, userRole: req.userRole },
        id,
      );
      return ResponseTraits.success(res, data);
    } catch (err) {
      next(err);
    }
  },

  async create(req, res, next) {
    try {
      const body = validate(createBookingSchema, req.body);
      const data = await BookingsService.create(req.userId, body);
      return ResponseTraits.created(res, data, 'Booking created');
    } catch (err) {
      next(err);
    }
  },

  async update(req, res, next) {
    try {
      const { id } = validate(idParamSchema, req.params);
      const body = validate(updateBookingSchema, req.body);
      const data = await BookingsService.update(
        { userId: req.userId, userRole: req.userRole },
        id,
        body,
      );
      return ResponseTraits.success(res, data, 'Booking updated');
    } catch (err) {
      next(err);
    }
  },

  async markBooked(req, res, next) {
    try {
      const { id } = validate(idParamSchema, req.params);
      const body = validate(markBookedSchema, req.body);
      const data = await BookingsService.markBooked(req.userId, id, body);
      return ResponseTraits.success(res, data, 'Student marked as booked');
    } catch (err) {
      next(err);
    }
  },
};

module.exports = BookingsController;
