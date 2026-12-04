'use strict';

const BaseRepository = require('./base.repository');

const BOOKING_INCLUDE = {
  property: {
    include: {
      landlord: {
        select: {
          id: true,
          landlordProfile: { select: { fullName: true, phone: true, businessName: true } },
        },
      },
      media: { orderBy: { sortOrder: 'asc' }, take: 1 },
    },
  },
  student: {
    select: {
      id: true,
      email: true,
      studentProfile: { select: { fullName: true, phone: true } },
    },
  },
};

class BookingRepository extends BaseRepository {
  constructor(db) {
    super(db, 'booking');
  }

  /** @param {number} id */
  async findDetailed(id) {
    return this.model.findFirst({
      where: { id },
      include: BOOKING_INCLUDE,
    });
  }

  withTx(tx) {
    return new BookingRepository(tx);
  }
}

module.exports = new BookingRepository();
module.exports.BOOKING_INCLUDE = BOOKING_INCLUDE;
