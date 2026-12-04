'use strict';

const prisma = require('../../config/database');
const logger = require('../../config/logger');

/**
 * Notify active students when an opportunity is published.
 * Scoped to university when universityId is set.
 *
 * @param {object} opportunity
 */
async function notifyStudentsOpportunityPublished(opportunity) {
  try {
    const where = { role: 'STUDENT', status: 'ACTIVE' };
    if (opportunity.universityId) {
      where.studentProfile = { universityId: opportunity.universityId };
    }

    const students = await prisma.user.findMany({
      where,
      select: { id: true },
    });

    if (students.length === 0) return;

    const title = 'New opportunity for you';
    const body = opportunity.isPinned
      ? `Pinned: ${opportunity.title}`
      : opportunity.title;
    const href = `/dashboard/opportunities/${opportunity.id}`;

    await prisma.notification.createMany({
      data: students.map((s) => ({
        userId: s.id,
        title,
        body,
        href,
        channel: 'IN_APP',
        metadata: {
          type: 'opportunity_published',
          opportunityId: opportunity.id,
        },
      })),
    });
  } catch (error) {
    logger.error('notifyStudentsOpportunityPublished failed', {
      opportunityId: opportunity.id,
      error: error.message,
    });
  }
}

/**
 * @param {number} studentId
 * @param {object} submission
 * @param {'APPROVED'|'REJECTED'} outcome
 */
async function notifyStudentSubmissionReviewed(studentId, submission, outcome) {
  try {
    const approved = outcome === 'APPROVED';
    await prisma.notification.create({
      data: {
        userId: studentId,
        title: approved ? 'Opportunity suggestion approved' : 'Opportunity suggestion declined',
        body: approved
          ? `"${submission.title}" is now live in Opportunities.`
          : `"${submission.title}" was not published.${submission.adminNote ? ` Note: ${submission.adminNote}` : ''}`,
        href: approved && submission.opportunityId
          ? `/dashboard/opportunities/${submission.opportunityId}`
          : '/dashboard/opportunities',
        channel: 'IN_APP',
        metadata: {
          type: 'opportunity_submission_reviewed',
          submissionId: submission.id,
          outcome,
        },
      },
    });
  } catch (error) {
    logger.error('notifyStudentSubmissionReviewed failed', {
      submissionId: submission.id,
      error: error.message,
    });
  }
}

module.exports = {
  notifyStudentsOpportunityPublished,
  notifyStudentSubmissionReviewed,
};
