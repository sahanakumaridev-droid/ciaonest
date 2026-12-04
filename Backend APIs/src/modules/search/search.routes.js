'use strict';

const { Router } = require('express');
const SearchController = require('./search.controller');
const { searchLimiter } = require('../../core/middleware/rate-limit.middleware');

const router = Router();

router.post('/parse', searchLimiter, SearchController.parse);

module.exports = router;
