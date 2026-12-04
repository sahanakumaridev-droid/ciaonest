'use strict';

const BaseRepository = require('./base.repository');

class UniversityRepository extends BaseRepository {
  constructor(db) {
    super(db, 'university');
  }
}

module.exports = new UniversityRepository();
