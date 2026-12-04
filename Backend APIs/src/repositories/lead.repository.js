'use strict';

const BaseRepository = require('./base.repository');

const LEAD_INCLUDE = {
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

class LeadRepository extends BaseRepository {
  constructor(db) {
    super(db, 'propertyLead');
  }

  /** @param {number} id */
  async findDetailed(id) {
    return this.model.findFirst({
      where: { id },
      include: LEAD_INCLUDE,
    });
  }

  withTx(tx) {
    return new LeadRepository(tx);
  }
}

module.exports = new LeadRepository();
module.exports.LEAD_INCLUDE = LEAD_INCLUDE;
