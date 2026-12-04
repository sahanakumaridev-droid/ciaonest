'use strict';

const prisma = require('../../config/database');
const bookingRepo = require('../../repositories/booking.repository');
const { BOOKING_INCLUDE } = require('../../repositories/booking.repository');
const { serializeBooking } = require('../../core/utils/booking.serializer');
const { buildPaginationMeta } = require('../../core/helpers/pagination.helper');
const {
  requireActiveProperty,
  assertBookingAccess,
} = require('../../core/helpers/property-access.helper');
const logger = require('../../config/logger');
const { NotFoundError, ForbiddenError, BadRequestError } = require('../../core/traits/error.traits');

const STATUS_LABELS = {
  INQUIRY_SENT: 'Inquiry sent',
  VIEWING_SCHEDULED: 'Viewing scheduled',
  VIEWING_COMPLETED: 'Viewing completed',
  BOOKED: 'Booked',
  CANCELLED: 'Cancelled',
};

function bookingDto(booking, auth) {
  return serializeBooking(booking, { includeContact: auth?.userRole === 'ADMIN' });
}

const BookingsService = {
  /**
   * @param {{ userId: number, userRole: string }} auth
   * @param {object} filters
   */
  async list(auth, filters) {
    try {
      const paginated = filters.paginated !== 'false';
      const where = {};

      if (auth.userRole === 'STUDENT') {
        where.studentId = auth.userId;
      } else if (auth.userRole === 'LANDLORD') {
        where.property = { landlordId: auth.userId };
      } else if (filters.studentId) {
        where.studentId = filters.studentId;
      }

      if (filters.status) where.status = filters.status;
      if (filters.propertyId) where.propertyId = filters.propertyId;

      const orderBy = { createdAt: filters.sortOrder === 'asc' ? 'asc' : 'desc' };

      if (!paginated) {
        const rows = await prisma.booking.findMany({
          where,
          orderBy,
          include: BOOKING_INCLUDE,
        });
        return { items: rows.map((row) => bookingDto(row, auth)), paginated: false };
      }

      const page = filters.page ?? 1;
      const limit = filters.limit ?? 50;
      const skip = (page - 1) * limit;

      const [total, rows] = await Promise.all([
        prisma.booking.count({ where }),
        prisma.booking.findMany({
          where,
          orderBy,
          skip,
          take: limit,
          include: BOOKING_INCLUDE,
        }),
      ]);

      return {
        items: rows.map((row) => bookingDto(row, auth)),
        paginated: true,
        ...buildPaginationMeta(total, page, limit),
      };
    } catch (error) {
      logger.error('BookingsService.list failed', { error: error.message });
      throw error;
    }
  },

  /** @param {{ userId: number, userRole: string }} auth @param {number} id */
  async getById(auth, id) {
    try {
      const booking = await bookingRepo.findDetailed(id);
      if (!booking) throw new NotFoundError('Booking', id);
      assertBookingAccess(booking, auth);
      return bookingDto(booking, auth);
    } catch (error) {
      logger.error('BookingsService.getById failed', { id, error: error.message });
      throw error;
    }
  },

  /** @param {number} studentId @param {object} data */
  async create(studentId, data) {
    try {
      await requireActiveProperty(data.propertyId);

      const booking = await bookingRepo.create(
        {
          studentId,
          propertyId: data.propertyId,
          status: 'INQUIRY_SENT',
          label: data.label?.trim() || STATUS_LABELS.INQUIRY_SENT,
          note: data.note?.trim() ?? null,
          scheduledAt: data.scheduledAt ?? null,
        },
        { include: BOOKING_INCLUDE },
      );

      return bookingDto(booking, { userRole: 'STUDENT', userId: studentId });
    } catch (error) {
      logger.error('BookingsService.create failed', { studentId, error: error.message });
      throw error;
    }
  },

  /**
   * @param {{ userId: number, userRole: string }} auth
   * @param {number} id
   * @param {object} data
   */
  async update(auth, id, data) {
    try {
      const existing = await bookingRepo.findDetailed(id);
      if (!existing) throw new NotFoundError('Booking', id);
      assertBookingAccess(existing, auth);

      const payload = BookingsService._buildUpdatePayload(auth, existing, data);
      if (!Object.keys(payload).length) {
        throw new BadRequestError('No valid fields to update');
      }

      const updated = await bookingRepo.update(id, payload, { include: BOOKING_INCLUDE });
      return bookingDto(updated, auth);
    } catch (error) {
      logger.error('BookingsService.update failed', { id, error: error.message });
      throw error;
    }
  },

  _buildUpdatePayload(auth, existing, data) {
    const payload = {};

    if (auth.userRole === 'STUDENT') {
      if (existing.studentId !== auth.userId) throw new ForbiddenError();
      if (data.status && data.status !== 'CANCELLED') {
        throw new BadRequestError('Students can only cancel bookings');
      }
      if (data.status === 'CANCELLED') {
        payload.status = 'CANCELLED';
        payload.label = STATUS_LABELS.CANCELLED;
      }
      if (data.note !== undefined) payload.note = data.note?.trim() ?? null;
      return payload;
    }

    if (auth.userRole === 'LANDLORD') {
      if (existing.property.landlordId !== auth.userId) throw new ForbiddenError();
      if (data.status) {
        BookingsService._assertLandlordStatusTransition(existing.status, data.status);
        payload.status = data.status;
        payload.label = STATUS_LABELS[data.status] ?? data.status;
      }
      if (data.scheduledAt !== undefined) payload.scheduledAt = data.scheduledAt;
      if (data.note !== undefined) payload.note = data.note?.trim() ?? null;
      if (data.label !== undefined) payload.label = data.label?.trim() ?? null;
      return payload;
    }

    // Admin
    if (data.status) {
      payload.status = data.status;
      if (!data.label) payload.label = STATUS_LABELS[data.status] ?? data.status;
    }
    if (data.scheduledAt !== undefined) payload.scheduledAt = data.scheduledAt;
    if (data.note !== undefined) payload.note = data.note?.trim() ?? null;
    if (data.label !== undefined) payload.label = data.label?.trim() ?? null;
    return payload;
  },

  /**
   * Confirm a completed viewing as a booking and reduce property vacancy.
   * @param {number} landlordId
   * @param {number} id
   * @param {{ roomsBooked?: number }} data
   */
  async markBooked(landlordId, id, data) {
    try {
      const existing = await bookingRepo.findDetailed(id);
      if (!existing) throw new NotFoundError('Booking', id);
      if (existing.property.landlordId !== landlordId) throw new ForbiddenError();
      if (existing.status !== 'VIEWING_COMPLETED') {
        throw new BadRequestError('Only completed viewings can be marked as booked');
      }

      const property = await prisma.property.findUnique({
        where: { id: existing.propertyId },
        select: { id: true, availableRooms: true, totalRooms: true, title: true },
      });
      if (!property) throw new NotFoundError('Property', existing.propertyId);

      const roomsBooked = data.roomsBooked ?? 1;
      if (property.availableRooms < 1) {
        throw new BadRequestError('No rooms available on this property');
      }
      if (roomsBooked > property.availableRooms) {
        throw new BadRequestError(
          `Only ${property.availableRooms} room${property.availableRooms === 1 ? '' : 's'} available`,
        );
      }

      const updated = await prisma.$transaction(async (tx) => {
        const row = await tx.booking.update({
          where: { id },
          data: {
            status: 'BOOKED',
            label: STATUS_LABELS.BOOKED,
            roomsBooked,
          },
          include: BOOKING_INCLUDE,
        });

        await tx.property.update({
          where: { id: property.id },
          data: { availableRooms: { decrement: roomsBooked } },
        });

        return row;
      });

      return bookingDto(updated, { userRole: 'LANDLORD', userId: landlordId });
    } catch (error) {
      logger.error('BookingsService.markBooked failed', { id, error: error.message });
      throw error;
    }
  },

  _assertLandlordStatusTransition(from, to) {
    if (to === 'CANCELLED') return;
    const allowed = {
      INQUIRY_SENT: ['VIEWING_SCHEDULED', 'CANCELLED'],
      VIEWING_SCHEDULED: ['VIEWING_COMPLETED', 'CANCELLED', 'INQUIRY_SENT'],
      VIEWING_COMPLETED: [],
      BOOKED: [],
      CANCELLED: [],
    };
    const next = allowed[from] ?? [];
    if (!next.includes(to)) {
      throw new BadRequestError(`Cannot change booking status from ${from} to ${to}`);
    }
  },
};

module.exports = BookingsService;
