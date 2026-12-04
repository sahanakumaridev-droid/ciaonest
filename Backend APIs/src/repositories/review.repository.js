'use strict';

const BaseRepository = require('./base.repository');

const REVIEW_INCLUDE = {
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
      studentProfile: { select: { fullName: true } },
    },
  },
  media: true,
};

class ReviewRepository extends BaseRepository {
  constructor(db) {
    super(db, 'review');
  }

  async findDetailed(id) {
    return this.model.findFirst({ where: { id }, include: REVIEW_INCLUDE });
  }

  withTx(tx) {
    return new ReviewRepository(tx);
  }
}

module.exports = new ReviewRepository();
module.exports.REVIEW_INCLUDE = REVIEW_INCLUDE;
