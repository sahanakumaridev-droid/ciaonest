'use strict';

const BaseRepository = require('./base.repository');

const COMPLAINT_INCLUDE = {
  property: {
    include: {
      landlord: {
        select: {
          id: true,
          landlordProfile: { select: { fullName: true, businessName: true } },
        },
      },
      media: { orderBy: { sortOrder: 'asc' }, take: 1 },
    },
  },
  complainant: {
    select: {
      id: true,
      email: true,
      role: true,
      studentProfile: { select: { fullName: true } },
      landlordProfile: { select: { fullName: true } },
    },
  },
  evidence: true,
  _count: { select: { responses: true } },
};

const COMPLAINT_DETAIL_INCLUDE = {
  ...COMPLAINT_INCLUDE,
  responses: {
    orderBy: { createdAt: 'asc' },
    include: {
      author: {
        select: {
          id: true,
          role: true,
          studentProfile: { select: { fullName: true } },
          landlordProfile: { select: { fullName: true } },
        },
      },
    },
  },
};

class ComplaintRepository extends BaseRepository {
  constructor(db) {
    super(db, 'complaint');
  }

  async findDetailed(id, withResponses = false) {
    return this.model.findFirst({
      where: { id },
      include: withResponses ? COMPLAINT_DETAIL_INCLUDE : COMPLAINT_INCLUDE,
    });
  }

  withTx(tx) {
    return new ComplaintRepository(tx);
  }
}

module.exports = new ComplaintRepository();
module.exports.COMPLAINT_INCLUDE = COMPLAINT_INCLUDE;
module.exports.COMPLAINT_DETAIL_INCLUDE = COMPLAINT_DETAIL_INCLUDE;
