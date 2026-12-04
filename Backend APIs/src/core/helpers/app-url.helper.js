'use strict';

const prisma = require('../../config/database');
const { getAdminNotifyEmails } = require('../../config/mail');
const { isAdminPrefEnabled } = require('./admin-notification-prefs.helper');
const {
  enqueueAdminNewLandlordEmail,
  enqueueAdminSiteInquiryEmail,
} = require('./email-queue.helper');
const logger = require('../../config/logger');

function stripTrailingSlash(url) {
  return (url ?? '').replace(/\/$/, '');
}

function getLandlordAppUrl() {
  return stripTrailingSlash(process.env.LANDLORD_APP_URL ?? 'http://localhost:5174');
}

function getStudentAppUrl() {
  return stripTrailingSlash(process.env.STUDENT_APP_URL ?? 'http://localhost:3000');
}

function getAdminAppUrl() {
  return stripTrailingSlash(process.env.ADMIN_APP_URL ?? 'http://localhost:5173');
}

/**
 * Resolve admin notification recipients: ADMIN_NOTIFY_EMAILS env first,
 * then active admins with email notification pref enabled.
 */
async function resolveAdminNotifyEmails() {
  const fromEnv = getAdminNotifyEmails();
  if (fromEnv.length) return fromEnv;

  try {
    const admins = await prisma.user.findMany({
      where: { role: 'ADMIN', status: 'ACTIVE' },
      select: { email: true, notificationPrefs: true },
    });
    return admins
      .filter((a) => isAdminPrefEnabled(a.notificationPrefs, 'email'))
      .map((a) => a.email.toLowerCase());
  } catch (error) {
    logger.error('resolveAdminNotifyEmails failed', { error: error.message });
    return [];
  }
}

/**
 * Notify admins about a new landlord registration.
 * @param {{ fullName: string, email?: string|null, phone?: string|null, businessName?: string, city?: string }} landlord
 */
async function notifyAdminsNewLandlord(landlord) {
  const recipients = await resolveAdminNotifyEmails();
  if (!recipients.length) return;

  const adminUrl = `${getAdminAppUrl()}/landlords/pending`;
  await Promise.all(
    recipients.map((to) =>
      enqueueAdminNewLandlordEmail({ to, adminUrl, ...landlord }).catch((err) => {
        logger.error('Failed to queue admin new landlord email', { to, error: err.message });
      }),
    ),
  );
}

/**
 * Notify admins about a new site inquiry.
 * @param {{ name: string, email: string, type: string, subject?: string, message: string }} inquiry
 */
async function notifyAdminsSiteInquiry(inquiry) {
  const recipients = await resolveAdminNotifyEmails();
  if (!recipients.length) return;

  const adminUrl = `${getAdminAppUrl()}/site-inquiries`;
  await Promise.all(
    recipients.map((to) =>
      enqueueAdminSiteInquiryEmail({ to, adminUrl, ...inquiry }).catch((err) => {
        logger.error('Failed to queue admin site inquiry email', { to, error: err.message });
      }),
    ),
  );
}

module.exports = {
  getLandlordAppUrl,
  getStudentAppUrl,
  getAdminAppUrl,
  resolveAdminNotifyEmails,
  notifyAdminsNewLandlord,
  notifyAdminsSiteInquiry,
};
