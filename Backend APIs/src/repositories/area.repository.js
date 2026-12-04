'use strict';

const BaseRepository = require('./base.repository');

class AreaRepository extends BaseRepository {
  constructor(db) {
    super(db, 'area');
  }
}

module.exports = new AreaRepository();
