'use strict';

const { Router } = require('express');
const SeoController = require('./seo.controller');
const authenticate = require('../../core/middleware/auth.middleware');
const authorize = require('../../core/middleware/rbac.middleware');

const router = Router();

/** Public — student app SSR metadata */
router.get('/lookup', SeoController.lookup);

router.use(authenticate, authorize('ADMIN'));

router.get('/', SeoController.list);
router.post('/', SeoController.create);
router.get('/:id', SeoController.getById);
router.patch('/:id', SeoController.update);
router.delete('/:id', SeoController.remove);

module.exports = router;
