'use strict';

const BaseRepository = require('./base.repository');

class CityRepository extends BaseRepository {
  constructor(db) {
    super(db, 'city');
  }
}

module.exports = new CityRepository();
