'use strict';

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../../config/database');
const userRepo = require('../../repositories/user.repository');
const TokenService = require('./token.service');
const BlacklistService = require('./blacklist.service');
const { serializeUser } = require('../../core/utils/user.serializer');
const { generateUniqueReferralCode } = require('../../core/utils/referral-code.helper');
const ReferralsService = require('../referrals/referrals.service');
const {
  enqueueWelcomeLandlordEmail,
  enqueueWelcomeStudentEmail,
} = require('../../core/helpers/email-queue.helper');
const {
  getLandlordAppUrl,
  getStudentAppUrl,
  notifyAdminsNewLandlord,
} = require('../../core/helpers/app-url.helper');
const { assertLandlordCanLogin } = require('../../core/helpers/landlord-auth.helper');
const { sanitizePhoneForStorage } = require('../../core/helpers/phone.helper');
const logger = require('../../config/logger');
const {
  UnauthorizedError,
  NotFoundError,
  ForbiddenError,
  ConflictError,
  BadRequestError,
} = require('../../core/traits/error.traits');

const BCRYPT_ROUNDS = parseInt(process.env.BCRYPT_ROUNDS ?? '12', 10);

const AuthService = {
  /**
   * Authenticate with email or phone + password.
   * @param {string} emailOrPhone
   * @param {string} password
   */
  async login(emailOrPhone, password) {
    try {
      const user = await userRepo.findByLoginIdentifier(emailOrPhone);

      if (!user || user.status !== 'ACTIVE') {
        throw new UnauthorizedError('Invalid credentials');
      }

      const match = await bcrypt.compare(password, user.passwordHash);
      if (!match) {
        throw new UnauthorizedError('Invalid credentials');
      }

      assertLandlordCanLogin(user);

      const accessToken = TokenService.signAccessToken(user);
      const { rawToken: refreshToken } = await TokenService.createRefreshToken(user.id);

      userRepo.updateLastLogin(user.id).catch((err) => {
        logger.warn('updateLastLogin failed', { userId: user.id, error: err.message });
      });

      return {
        accessToken,
        refreshToken,
        user: serializeUser(user),
      };
    } catch (error) {
      logger.error('AuthService.login failed', { emailOrPhone, error: error.message });
      throw error;
    }
  },

  /**
   * Exchange a valid refresh token for new access + refresh tokens.
   * @param {string} rawRefreshToken
   */
  async refresh(rawRefreshToken) {
    try {
      let tokenRow = await TokenService.findRefreshToken(rawRefreshToken);

      // Multi-tab race: old RT already rotated — return the grace replacement.
      if (!tokenRow) {
        const reusedRaw = await TokenService.findReuseGraceRefreshToken(rawRefreshToken);
        if (reusedRaw) {
          tokenRow = await TokenService.findRefreshToken(reusedRaw);
          if (tokenRow && !tokenRow.revokedAt && tokenRow.expiresAt >= new Date()) {
            if (tokenRow.user.status !== 'ACTIVE') {
              throw new ForbiddenError('Account is not active');
            }
            assertLandlordCanLogin(tokenRow.user);
            const accessToken = TokenService.signAccessToken(tokenRow.user);
            return { accessToken, refreshToken: reusedRaw };
          }
        }
        throw new UnauthorizedError('Invalid refresh token');
      }

      if (tokenRow.revokedAt) {
        const reusedRaw = await TokenService.findReuseGraceRefreshToken(rawRefreshToken);
        if (reusedRaw) {
          const freshRow = await TokenService.findRefreshToken(reusedRaw);
          if (freshRow && !freshRow.revokedAt && freshRow.expiresAt >= new Date()) {
            if (freshRow.user.status !== 'ACTIVE') {
              throw new ForbiddenError('Account is not active');
            }
            assertLandlordCanLogin(freshRow.user);
            const accessToken = TokenService.signAccessToken(freshRow.user);
            return { accessToken, refreshToken: reusedRaw };
          }
        }
        throw new UnauthorizedError('Refresh token has been revoked. Please log in again.');
      }

      if (tokenRow.expiresAt < new Date()) {
        throw new UnauthorizedError('Refresh token expired');
      }

      if (tokenRow.user.status !== 'ACTIVE') {
        throw new ForbiddenError('Account is not active');
      }

      assertLandlordCanLogin(tokenRow.user);

      const { rawToken: refreshToken } = await TokenService.rotateRefreshToken(tokenRow);
      const accessToken = TokenService.signAccessToken(tokenRow.user);

      return { accessToken, refreshToken };
    } catch (error) {
      logger.error('AuthService.refresh failed', { error: error.message });
      throw error;
    }
  },

  /**
   * Revoke refresh token and blacklist access token.
   * @param {string} rawRefreshToken
   * @param {string|null} accessToken
   */
  async logout(rawRefreshToken, accessToken) {
    try {
      const tokenRow = await TokenService.findRefreshTokenRow(rawRefreshToken);
      if (tokenRow && !tokenRow.revokedAt) {
        await TokenService.revokeRefreshToken(tokenRow);
      }

      if (accessToken) {
        const decoded = jwt.decode(accessToken);
        if (decoded?.exp) {
          await BlacklistService.blacklistAccessToken(
            accessToken,
            new Date(decoded.exp * 1000),
          );
        }
      }
    } catch (error) {
      logger.error('AuthService.logout failed', { error: error.message });
      throw error;
    }
  },

  /**
   * Current user profile.
   * @param {number} userId
   */
  async me(userId) {
    try {
      const user = await userRepo.findByIdWithProfiles(userId);
      if (!user || user.status === 'DELETED') {
        throw new NotFoundError('User', userId);
      }
      return serializeUser(user);
    } catch (error) {
      logger.error('AuthService.me failed', { userId, error: error.message });
      throw error;
    }
  },

  /**
   * Change password for the authenticated user.
   * @param {number} userId
   * @param {string} currentPassword
   * @param {string} newPassword
   */
  async changePassword(userId, currentPassword, newPassword) {
    try {
      const user = await userRepo.findByIdWithProfiles(userId);
      if (!user || user.status === 'DELETED') {
        throw new NotFoundError('User', userId);
      }

      const match = await bcrypt.compare(currentPassword, user.passwordHash);
      if (!match) {
        throw new UnauthorizedError('Current password is incorrect');
      }

      if (currentPassword === newPassword) {
        throw new BadRequestError('New password must be different from current password');
      }

      const passwordHash = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
      await userRepo.updatePassword(userId, passwordHash);

      return { message: 'Password updated successfully' };
    } catch (error) {
      logger.error('AuthService.changePassword failed', { userId, error: error.message });
      throw error;
    }
  },

  /**
   * Update current user profile (admin display name, email, notification prefs).
   * @param {number} userId
   * @param {object} data
   */
  async updateMe(userId, data) {
    try {
      const user = await userRepo.findByIdWithProfiles(userId);
      if (!user || user.status === 'DELETED') {
        throw new NotFoundError('User', userId);
      }

      const updates = {};

      if (data.displayName !== undefined) {
        updates.displayName = data.displayName.trim();
      }

      if (data.email !== undefined) {
        const email = data.email.trim().toLowerCase();
        if (email !== user.email) {
          const existing = await userRepo.findByEmail(email);
          if (existing && existing.id !== userId) {
            throw new ConflictError('Email already in use');
          }
          updates.email = email;
        }
      }

      if (data.notificationPrefs !== undefined) {
        const current = user.notificationPrefs && typeof user.notificationPrefs === 'object'
          ? user.notificationPrefs
          : {};
        updates.notificationPrefs = { ...current, ...data.notificationPrefs };
      }

      if (Object.keys(updates).length === 0) {
        return serializeUser(user);
      }

      const updated = await prisma.user.update({
        where: { id: userId },
        data: updates,
        include: { studentProfile: true, landlordProfile: true },
      });

      return serializeUser(updated);
    } catch (error) {
      logger.error('AuthService.updateMe failed', { userId, error: error.message });
      throw error;
    }
  },

  /** @param {object} data */
  async registerStudent(data) {
    try {
      const existing = await userRepo.findByEmail(data.email);
      if (existing) throw new ConflictError('Email already registered');

      const phone = sanitizePhoneForStorage(data.phone);
      if (phone && await userRepo.isPhoneTaken(phone)) {
        throw new ConflictError('Phone number already registered');
      }

      if (data.universityId) {
        const uni = await prisma.university.findFirst({
          where: { id: data.universityId, isActive: true },
        });
        if (!uni) throw new NotFoundError('University', data.universityId);
      }

      const passwordHash = await bcrypt.hash(data.password, BCRYPT_ROUNDS);
      const referralCode = await generateUniqueReferralCode();

      const user = await prisma.$transaction(async (tx) => {
        const created = await tx.user.create({
          data: {
            email: data.email.trim().toLowerCase(),
            passwordHash,
            role: 'STUDENT',
            status: 'ACTIVE',
            emailVerified: false,
          },
        });

        await tx.studentProfile.create({
          data: {
            userId: created.id,
            fullName: data.fullName.trim(),
            phone,
            city: data.city?.trim() ?? null,
            universityId: data.universityId ?? null,
            referralCode,
          },
        });

        return tx.user.findUnique({
          where: { id: created.id },
          include: {
            studentProfile: {
              include: {
                university: {
                  select: { id: true, name: true, shortName: true, slug: true, city: true },
                },
              },
            },
            landlordProfile: true,
          },
        });
      });

      if (data.referralCodeUsed) {
        await ReferralsService.completeSignup(user.id, data.referralCodeUsed).catch(() => {});
      }

      enqueueWelcomeStudentEmail({
        to: user.email,
        fullName: data.fullName.trim(),
        loginUrl: getStudentAppUrl(),
      }).catch((err) => {
        logger.error('Failed to queue welcome student email', { error: err.message, userId: user.id });
      });

      const accessToken = TokenService.signAccessToken(user);
      const { rawToken: refreshToken } = await TokenService.createRefreshToken(user.id);

      return {
        accessToken,
        refreshToken,
        user: serializeUser(user),
      };
    } catch (error) {
      logger.error('AuthService.registerStudent failed', { error: error.message });
      throw error;
    }
  },

  /** @param {object} data */
  async registerLandlord(data) {
    try {
      const email = data.email ? String(data.email).trim().toLowerCase() : null;
      const phone = data.phone ? sanitizePhoneForStorage(data.phone) : null;

      if (!email && !phone) {
        throw new BadRequestError('Provide an email or phone number');
      }
      if (data.phone && !phone) {
        throw new BadRequestError('Enter a valid phone number');
      }

      if (email) {
        const existing = await userRepo.findByEmail(email);
        if (existing) throw new ConflictError('Email already registered');
      }
      if (phone && await userRepo.isPhoneTaken(phone)) {
        throw new ConflictError('Phone number already registered');
      }

      const passwordHash = await bcrypt.hash(data.password, BCRYPT_ROUNDS);

      const user = await prisma.$transaction(async (tx) => {
        const created = await tx.user.create({
          data: {
            email,
            passwordHash,
            role: 'LANDLORD',
            status: 'ACTIVE',
            emailVerified: false,
          },
        });

        await tx.landlordProfile.create({
          data: {
            userId: created.id,
            fullName: data.fullName.trim(),
            phone,
            city: data.city?.trim() ?? null,
            address: data.address.trim(),
            businessName: data.businessName?.trim() ?? null,
            verificationStatus: 'PENDING',
            cnicStatus: 'PENDING',
          },
        });

        return tx.user.findUnique({
          where: { id: created.id },
          include: { studentProfile: true, landlordProfile: true },
        });
      });

      const accessToken = TokenService.signAccessToken(user);
      const { rawToken: refreshToken } = await TokenService.createRefreshToken(user.id);

      userRepo.updateLastLogin(user.id).catch((err) => {
        logger.warn('updateLastLogin failed', { userId: user.id, error: err.message });
      });

      if (user.email) {
        enqueueWelcomeLandlordEmail({
          to: user.email,
          fullName: data.fullName.trim(),
          loginUrl: getLandlordAppUrl(),
        }).catch((err) => {
          logger.error('Failed to queue welcome landlord email', { error: err.message, userId: user.id });
        });
      }

      notifyAdminsNewLandlord({
        fullName: data.fullName.trim(),
        email: user.email,
        phone,
        businessName: data.businessName?.trim() ?? null,
        city: data.city?.trim() ?? null,
      }).catch((err) => {
        logger.error('Failed to notify admins of new landlord', { error: err.message, userId: user.id });
      });

      return {
        message: 'Your account has been created. Complete your profile and wait for admin verification before listing properties.',
        accessToken,
        refreshToken,
        user: serializeUser(user),
      };
    } catch (error) {
      logger.error('AuthService.registerLandlord failed', { error: error.message });
      throw error;
    }
  },
};

module.exports = AuthService;
