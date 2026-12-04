'use strict';

const ResponseTraits = require('../../core/traits/response.traits');
const GeocodeService = require('./geocode.service');

const GeocodeController = {
  async searchAddresses(req, res, next) {
    try {
      const query = String(req.query.q ?? req.query.query ?? '').trim();
      const limit = Math.min(Math.max(parseInt(req.query.limit ?? '6', 10) || 6, 1), 10);

      const results = await GeocodeService.searchAddresses({ query, limit });
      return ResponseTraits.success(res, results);
    } catch (err) {
      next(err);
    }
  },
};

module.exports = GeocodeController;
