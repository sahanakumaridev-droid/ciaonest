'use strict';

const { Router } = require('express');

const router = Router();

router.get('/', (_req, res) => {
  res.json({
    success: true,
    name: process.env.APP_NAME ?? 'CiaoNest API',
    version: '1.0.0',
    endpoints: {
      auth: '/auth',
      cities: '/cities',
      areas: '/areas',
      universities: '/universities',
      'home-testimonials': '/home-testimonials',
      properties: '/properties',
      students: '/students',
      landlords: '/landlords',
      bookings: '/bookings',
      leads: '/leads',
      messages: '/messages',
      reviews: '/reviews',
      complaints: '/complaints',
      referrals: '/referrals',
      jobs: '/jobs',
      opportunities: '/opportunities',
      blogs: '/blogs',
      coupons: '/coupons',
      notifications: '/notifications',
      admin: '/admin',
      'seo-pages': '/seo-pages',
      'site-inquiries': '/site-inquiries',
      search: '/search',
      ai: '/ai',
      geocode: '/geocode',
      ledger: '/ledger',
      health: '/health',
    },
  });
});

router.use('/auth', require('./auth/auth.routes'));
router.use('/cities', require('./cities/cities.routes'));
router.use('/areas', require('./areas/areas.routes'));
router.use('/universities', require('./universities/universities.routes'));
router.use('/home-testimonials', require('./home-testimonials/home-testimonials.routes'));
router.use('/properties', require('./properties/properties.routes'));
router.use('/students', require('./students/students.routes'));
router.use('/landlords', require('./landlords/landlords.routes'));
router.use('/bookings', require('./bookings/bookings.routes'));
router.use('/leads', require('./leads/leads.routes'));
router.use('/messages', require('./messages/messages.routes'));
router.use('/reviews', require('./reviews/reviews.routes'));
router.use('/complaints', require('./complaints/complaints.routes'));
router.use('/referrals', require('./referrals/referrals.routes'));
router.use('/jobs', require('./jobs/jobs.routes'));
router.use('/opportunities', require('./opportunities/opportunities.routes'));
router.use('/blogs', require('./blogs/blogs.routes'));
router.use('/coupons', require('./coupons/coupons.routes'));
router.use('/notifications', require('./notifications/notifications.routes'));
router.use('/push', require('./push/push.routes'));
router.use('/admin', require('./admin/admin.routes'));
router.use('/seo-pages', require('./seo/seo.routes'));
router.use('/site-inquiries', require('./site-inquiries/site-inquiries.routes'));
router.use('/search', require('./search/search.routes'));
router.use('/ai', require('./ai/ai.routes'));
router.use('/geocode', require('./geocode/geocode.routes'));
router.use('/ledger', require('./ledger/ledger.routes'));

module.exports = router;
