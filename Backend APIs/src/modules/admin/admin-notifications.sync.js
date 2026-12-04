'use strict';

const prisma = require('../../config/database');
const { isAdminPrefEnabled } = require('../../core/helpers/admin-notification-prefs.helper');
const logger = require('../../config/logger');

/**
 * Alert templates keyed by stable metadata.alertKey for idempotent upserts.
 * @param {object} ctx — overview counts
 */
function buildAlertTemplates(ctx) {
  const templates = [];

  if (ctx.propertiesPending > 0) {
    templates.push({
      alertKey: 'properties-pending',
      prefKey: 'listings',
      type: 'property',
      title: 'Listings pending approval',
      body: `${ctx.propertiesPending} listing(s) waiting for review.`,
      href: '/properties/pending',
    });
  }

  if (ctx.landlordsPendingVerification > 0) {
    templates.push({
      alertKey: 'landlords-verify',
      prefKey: 'landlords',
      type: 'landlord',
      title: 'Landlord verification queue',
      body: `${ctx.landlordsPendingVerification} landlord(s) awaiting document review.`,
      href: '/landlords/verification',
    });
  }

  if (ctx.reviewsFlagged > 0) {
    templates.push({
      alertKey: 'reviews-flagged',
      prefKey: 'reviews',
      type: 'review',
      title: 'Flagged reviews',
      body: `${ctx.reviewsFlagged} review(s) flagged for attention.`,
      href: '/properties/reviews/flagged',
    });
  }

  if (ctx.leadsNew > 0) {
    templates.push({
      alertKey: 'leads-new',
      prefKey: 'listings',
      type: 'lead',
      title: 'New student leads',
      body: `${ctx.leadsNew} new lead(s) from property engagement.`,
      href: '/students/inquiries',
    });
  }

  if (ctx.jobApplicationsNew > 0) {
    templates.push({
      alertKey: 'jobs-apps',
      prefKey: 'jobs',
      type: 'job',
      title: 'New job applications',
      body: `${ctx.jobApplicationsNew} application(s) awaiting review.`,
      href: '/jobs/applications',
    });
  }

  if (ctx.opportunitySubmissionsPending > 0) {
    templates.push({
      alertKey: 'opportunity-suggestions',
      prefKey: 'jobs',
      type: 'job',
      title: 'Student opportunity suggestions',
      body: `${ctx.opportunitySubmissionsPending} suggestion(s) awaiting review.`,
      href: '/opportunities/submissions',
    });
  }

  const openComplaints = (ctx.complaintsPending ?? 0) + (ctx.complaintsAwaiting ?? 0);
  if (openComplaints > 0) {
    templates.push({
      alertKey: 'complaints-open',
      prefKey: 'complaints',
      type: 'complaint',
      title: 'Complaints need attention',
      body: `${openComplaints} complaint(s) pending or awaiting response.`,
      href: '/complaints/pending',
    });
  }

  if (ctx.propertiesReported > 0) {
    templates.push({
      alertKey: 'properties-reported',
      prefKey: 'listings',
      type: 'property',
      title: 'Reported listings',
      body: `${ctx.propertiesReported} listing(s) flagged by users.`,
      href: '/properties/reported',
    });
  }

  if (ctx.ledgerProofsPending > 0) {
    templates.push({
      alertKey: 'ledger-proofs',
      prefKey: 'landlords',
      type: 'landlord',
      title: 'Ledger payment proofs',
      body: `${ctx.ledgerProofsPending} payment proof(s) awaiting review.`,
      href: '/ledger',
    });
  }

  return templates;
}

const AdminNotificationsSync = {
  /**
   * Upsert in-app notifications for an admin user from live counts, respecting prefs.
   * @param {number} adminUserId
   * @param {object|null} notificationPrefs
   * @param {object} ctx
   */
  async syncForAdmin(adminUserId, notificationPrefs, ctx) {
    try {
      const templates = buildAlertTemplates(ctx).filter((t) =>
        isAdminPrefEnabled(notificationPrefs, t.prefKey),
      );
      const activeKeys = templates.map((t) => t.alertKey);

      const existing = await prisma.notification.findMany({
        where: {
          userId: adminUserId,
          channel: 'IN_APP',
        },
        select: { id: true, metadata: true, readAt: true },
      });

      const existingByKey = new Map();
      for (const row of existing) {
        const key = row.metadata?.alertKey;
        if (key) existingByKey.set(key, row);
      }

      for (const template of templates) {
        const prev = existingByKey.get(template.alertKey);
        const metadata = {
          alertKey: template.alertKey,
          type: template.type,
          prefKey: template.prefKey,
        };

        if (prev) {
          await prisma.notification.update({
            where: { id: prev.id },
            data: {
              title: template.title,
              body: template.body,
              href: template.href,
              metadata,
            },
          });
        } else {
          await prisma.notification.create({
            data: {
              userId: adminUserId,
              title: template.title,
              body: template.body,
              href: template.href,
              channel: 'IN_APP',
              metadata,
            },
          });
        }
      }

      const stale = existing.filter((row) => {
        const key = row.metadata?.alertKey;
        return key && !activeKeys.includes(key);
      });

      if (stale.length > 0) {
        await prisma.notification.deleteMany({
          where: { id: { in: stale.map((r) => r.id) } },
        });
      }
    } catch (error) {
      logger.warn('AdminNotificationsSync.syncForAdmin failed', {
        adminUserId,
        error: error.message,
      });
    }
  },
};

module.exports = AdminNotificationsSync;
