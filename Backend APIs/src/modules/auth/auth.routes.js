'use strict';

const { Router } = require('express');
const AuthController = require('./auth.controller');
const authenticate = require('../../core/middleware/auth.middleware');
const router = Router();

// Public
router.post('/login', AuthController.login);
router.post('/refresh', AuthController.refresh);
router.post('/register/student', AuthController.registerStudent);
router.post('/register/landlord', AuthController.registerLandlord);
router.post('/forgot-password', AuthController.forgotPassword);
router.post('/reset-password', AuthController.resetPassword);
router.get('/google', AuthController.googleLogin);
router.get('/google/callback', AuthController.googleCallback);

// Protected
router.get('/me', authenticate, AuthController.me);
router.patch('/me', authenticate, AuthController.updateMe);
router.patch('/me/password', authenticate, AuthController.changePassword);
router.post('/logout', authenticate, AuthController.logout);

module.exports = router;
