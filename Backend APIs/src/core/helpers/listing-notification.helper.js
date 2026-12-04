'use strict';

const { escapeHtml, emailParagraph, emailAlertBox } = require('../../emails/templates/layout');
const { getLandlordAppUrl } = require('./app-url.helper');
const { enqueueLandlordListingStatusEmail } = require('./email-queue.helper');
const logger = require('../../config/logger');

const STATUS_LABELS = {
  DRAFT: 'Draft',
  PENDING: 'Pending approval',
  ACTIVE: 'Live',
  REJECTED: 'Rejected',
  ARCHIVED: 'Archived',
  REPORTED: 'Reported',
  FEATURED: 'Featured',
};

/**
 * @param {string} status
 * @param {number} propertyId
 */
function getListingHref(status, propertyId) {
  const base = getLandlordAppUrl();
  const routes = {
    DRAFT: '/listings/draft',
    PENDING: '/listings/pending',
    ACTIVE: '/listings/active',
    REJECTED: '/listings/rejected',
    ARCHIVED: '/listings/archived',
    REPORTED: '/listings/active',
  };
  const listPath = routes[status] ?? '/listings';
  return `${base}${listPath}`;
}

/**
 * @param {string} newStatus
 * @param {{ listingTitle: string, rejectionReason?: string|null }} ctx
 */
function buildListingStatusEmailContent(newStatus, { listingTitle, rejectionReason }) {
  const title = escapeHtml(listingTitle);
  const reason = rejectionReason ? String(rejectionReason).trim() : '';

  switch (newStatus) {
    case 'PENDING':
      return {
        subject: `Listing submitted for review — ${listingTitle}`,
        emailTitle: 'Submitted for approval',
        messageHtml: emailParagraph(`Your listing <strong>${title}</strong> has been submitted and is waiting for admin review. We will email you when the status changes.`),
        textMessage: `Your listing "${listingTitle}" has been submitted and is waiting for admin review.`,
        ctaLabel: 'View pending listings',
      };
    case 'ACTIVE':
      return {
        subject: `Your listing is now live — ${listingTitle}`,
        emailTitle: 'Listing approved',
        messageHtml: emailParagraph(`Great news — your listing <strong>${title}</strong> has been approved and is now visible to students on CiaoNest.`),
        textMessage: `Your listing "${listingTitle}" is now live on CiaoNest.`,
        ctaLabel: 'View active listings',
      };
    case 'REJECTED':
      return {
        subject: `Listing needs changes — ${listingTitle}`,
        emailTitle: 'Listing rejected',
        messageHtml: [
          emailParagraph(`Your listing <strong>${title}</strong> was not approved. Please review the feedback below, update the listing, and submit it again.`),
          reason ? emailAlertBox('Reason', escapeHtml(reason)) : '',
        ].join(''),
        textMessage: [
          `Your listing "${listingTitle}" was rejected.`,
          reason ? `Reason: ${reason}` : '',
        ].filter(Boolean).join('\n'),
        ctaLabel: 'Review listing',
      };
    case 'ARCHIVED':
      return {
        subject: `Listing archived — ${listingTitle}`,
        emailTitle: 'Listing archived',
        messageHtml: emailParagraph(`Your listing <strong>${title}</strong> has been archived and is no longer visible to students.`, { last: true }),
        textMessage: `Your listing "${listingTitle}" has been archived.`,
        ctaLabel: 'View archived listings',
      };
    case 'REPORTED':
      return {
        subject: `Listing under review — ${listingTitle}`,
        emailTitle: 'Listing reported',
        messageHtml: [
          emailParagraph(`Your listing <strong>${title}</strong> has been flagged for review and is temporarily hidden from students while our team investigates.`),
          reason ? emailAlertBox('Summary', escapeHtml(reason), 'warning') : '',
        ].join(''),
        textMessage: [
          `Your listing "${listingTitle}" is under review after student reports.`,
          reason ? `Summary: ${reason}` : '',
        ].filter(Boolean).join('\n'),
        ctaLabel: 'View listings',
      };
    case 'DRAFT':
      return {
        subject: `Listing moved to draft — ${listingTitle}`,
        emailTitle: 'Listing status updated',
        messageHtml: emailParagraph(`Your listing <strong>${title}</strong> is now saved as a draft.`, { last: true }),
        textMessage: `Your listing "${listingTitle}" is now a draft.`,
        ctaLabel: 'View draft listings',
      };
    default:
      return {
        subject: `Listing status updated — ${listingTitle}`,
        emailTitle: 'Listing status updated',
        messageHtml: emailParagraph(`The status of your listing <strong>${title}</strong> changed to <strong>${escapeHtml(STATUS_LABELS[newStatus] ?? newStatus)}</strong>.`, { last: true }),
        textMessage: `Your listing "${listingTitle}" status is now ${STATUS_LABELS[newStatus] ?? newStatus}.`,
        ctaLabel: 'Open landlord portal',
      };
  }
}

/**
 * Email the landlord when a listing status changes.
 * @param {{
 *   property: object,
 *   previousStatus: string,
 *   newStatus: string,
 *   rejectionReason?: string|null,
 * }} params
 */
async function notifyLandlordListingStatusChange({
  property,
  previousStatus,
  newStatus,
  rejectionReason = null,
}) {
  try {
    if (!property || !newStatus || previousStatus === newStatus) return;

    const email = property.landlord?.email;
    if (!email) return;

    const fullName = property.landlord?.landlordProfile?.fullName ?? 'Landlord';
    const listingTitle = property.title ?? 'Your listing';
    const content = buildListingStatusEmailContent(newStatus, {
      listingTitle,
      rejectionReason: rejectionReason ?? property.rejectionReason ?? null,
    });

    await enqueueLandlordListingStatusEmail({
      to: email,
      fullName,
      listingTitle,
      previousStatus: STATUS_LABELS[previousStatus] ?? previousStatus,
      newStatus: STATUS_LABELS[newStatus] ?? newStatus,
      listingUrl: getListingHref(newStatus, property.id),
      ...content,
    });
  } catch (error) {
    logger.error('notifyLandlordListingStatusChange failed', {
      propertyId: property?.id,
      previousStatus,
      newStatus,
      error: error.message,
    });
  }
}

module.exports = {
  notifyLandlordListingStatusChange,
  STATUS_LABELS,
};
