'use strict';

const BaseRepository = require('./base.repository');

class HomeTestimonialRepository extends BaseRepository {
  constructor(db) {
    super(db, 'homeTestimonial');
  }
}

module.exports = new HomeTestimonialRepository();
