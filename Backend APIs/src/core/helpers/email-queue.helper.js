'use strict';

const { emailQueue } = require('../../config/queue');
const logger = require('../../config/logger');

const DEFAULT_JOB_OPTS = {
  removeOnComplete: 200,
  removeOnFail: 500,
  attempts: 3,
  backoff: { type: 'exponential', delay: 5000 },
};

/**
 * @param {string} jobName
 * @param {string | string[]} to
 * @param {string} type
 * @param {object} data
 */
async function enqueueEmail(jobName, to, type, data) {
  await emailQueue.add(
    jobName,
    { to, type, data },
    DEFAULT_JOB_OPTS,
  );
  logger.info('Email queued', { jobName, type, to });
}

async function enqueuePasswordResetEmail({ to, resetUrl, role }) {
  await enqueueEmail('password-reset', to, 'PASSWORD_RESET', { resetUrl, role });
}

async function enqueueWelcomeLandlordEmail({ to, fullName, loginUrl }) {
  await enqueueEmail('welcome-landlord', to, 'WELCOME_LANDLORD', { fullName, loginUrl });
}

async function enqueueWelcomeStudentEmail({ to, fullName, loginUrl }) {
  await enqueueEmail('welcome-student', to, 'WELCOME_STUDENT', { fullName, loginUrl });
}

async function enqueueLandlordVerificationApprovedEmail({ to, fullName, dashboardUrl }) {
  await enqueueEmail('landlord-verified', to, 'LANDLORD_VERIFICATION_APPROVED', { fullName, dashboardUrl });
}

async function enqueueLandlordVerificationRejectedEmail({ to, fullName, reason, profileUrl }) {
  await enqueueEmail('landlord-rejected', to, 'LANDLORD_VERIFICATION_REJECTED', { fullName, reason, profileUrl });
}

async function enqueueReferralInviteEmail({ to, referrerName, signupUrl }) {
  await enqueueEmail('referral-invite', to, 'REFERRAL_INVITE', { referrerName, signupUrl });
}

async function enqueueAdminNewLandlordEmail({ to, fullName, email, phone, businessName, city, adminUrl }) {
  await enqueueEmail('admin-new-landlord', to, 'ADMIN_NEW_LANDLORD', {
    fullName,
    email: email || '—',
    phone: phone || '—',
    businessName,
    city,
    adminUrl,
  });
}

async function enqueueSiteInquiryConfirmationEmail({ to, name, type, subject }) {
  await enqueueEmail('site-inquiry-confirmation', to, 'SITE_INQUIRY_CONFIRMATION', {
    name,
    type,
    subject,
  });
}

async function enqueueAdminSiteInquiryEmail({ to, name, email, type, subject, message, adminUrl }) {
  await enqueueEmail('admin-site-inquiry', to, 'ADMIN_SITE_INQUIRY', {
    name,
    email,
    type,
    subject,
    message,
    adminUrl,
  });
}

async function enqueueLandlordLedgerDueReminderEmail({ to, fullName, amount, dueDate, ledgerUrl }) {
  await enqueueEmail('landlord-ledger-due', to, 'LANDLORD_LEDGER_DUE_REMINDER', {
    fullName,
    amount,
    dueDate,
    ledgerUrl,
  });
}

async function enqueueLandlordListingStatusEmail({
  to,
  fullName,
  listingTitle,
  previousStatus,
  newStatus,
  listingUrl,
  subject,
  emailTitle,
  messageHtml,
  textMessage,
  ctaLabel,
}) {
  await enqueueEmail('landlord-listing-status', to, 'LANDLORD_LISTING_STATUS_CHANGED', {
    fullName,
    listingTitle,
    previousStatus,
    newStatus,
    listingUrl,
    subject,
    emailTitle,
    messageHtml,
    textMessage,
    ctaLabel,
  });
}

module.exports = {
  enqueueEmail,
  enqueuePasswordResetEmail,
  enqueueWelcomeLandlordEmail,
  enqueueWelcomeStudentEmail,
  enqueueLandlordVerificationApprovedEmail,
  enqueueLandlordVerificationRejectedEmail,
  enqueueReferralInviteEmail,
  enqueueAdminNewLandlordEmail,
  enqueueSiteInquiryConfirmationEmail,
  enqueueAdminSiteInquiryEmail,
  enqueueLandlordLedgerDueReminderEmail,
  enqueueLandlordListingStatusEmail,
};
