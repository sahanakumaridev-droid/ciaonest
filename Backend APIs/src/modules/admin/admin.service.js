'use strict';

const prisma = require('../../config/database');
const logger = require('../../config/logger');
const { serializeComplaint } = require('../../core/utils/complaint.serializer');
const { buildRegistrationSeries } = require('../../core/helpers/admin-registration-series.helper');

const AdminService = {
  /** Dashboard counts + breakdowns for admin portal */
  async getOverview() {
    try {
      const [
        students,
        studentsPending,
        studentsSuspended,
        landlords,
        landlordsPendingVerification,
        properties,
        propertiesPending,
        propertiesActive,
        propertiesRejected,
        propertiesArchived,
        propertiesReported,
        complaintsPending,
        complaintsUnderReview,
        complaintsAwaiting,
        complaintsResolved,
        complaintsRejected,
        reviewsFlagged,
        reviewsTotal,
        leadsNew,
        leadsTotal,
        bookingsOpen,
        jobsActive,
        couponsActive,
        jobApplicationsNew,
        opportunitySubmissionsPending,
        ledgerProofsPending,
        recentStudentUsers,
        recentComplaintRows,
        recentPendingProperties,
        registrationSeries,
      ] = await Promise.all([
        prisma.user.count({ where: { role: 'STUDENT', status: { not: 'DELETED' } } }),
        prisma.user.count({ where: { role: 'STUDENT', status: 'PENDING' } }),
        prisma.user.count({ where: { role: 'STUDENT', status: 'SUSPENDED' } }),
        prisma.user.count({ where: { role: 'LANDLORD', status: { not: 'DELETED' } } }),
        prisma.landlordProfile.count({ where: { verificationStatus: 'PENDING' } }),
        prisma.property.count(),
        prisma.property.count({ where: { status: 'PENDING' } }),
        prisma.property.count({ where: { status: 'ACTIVE' } }),
        prisma.property.count({ where: { status: 'REJECTED' } }),
        prisma.property.count({ where: { status: 'ARCHIVED' } }),
        prisma.property.count({ where: { status: 'REPORTED' } }),
        prisma.complaint.count({ where: { status: 'PENDING' } }),
        prisma.complaint.count({ where: { status: 'UNDER_REVIEW' } }),
        prisma.complaint.count({ where: { status: 'AWAITING_RESPONSE' } }),
        prisma.complaint.count({ where: { status: 'RESOLVED' } }),
        prisma.complaint.count({ where: { status: 'REJECTED' } }),
        prisma.review.count({ where: { flagged: true } }),
        prisma.review.count({ where: { status: 'APPROVED' } }),
        prisma.propertyLead.count({ where: { status: 'NEW' } }),
        prisma.propertyLead.count(),
        prisma.booking.count({
          where: { status: { in: ['INQUIRY_SENT', 'VIEWING_SCHEDULED'] } },
        }),
        prisma.job.count({ where: { status: 'ACTIVE' } }),
        prisma.coupon.count({ where: { status: 'ACTIVE' } }),
        prisma.jobApplication.count({ where: { status: 'NEW' } }),
        prisma.opportunitySubmission.count({ where: { status: 'PENDING' } }),
        prisma.landlordLedgerPaymentProof.count({ where: { status: 'PENDING' } }),
        prisma.user.findMany({
          where: { role: 'STUDENT', status: { not: 'DELETED' } },
          orderBy: { createdAt: 'desc' },
          take: 5,
          include: {
            studentProfile: { include: { university: true } },
          },
        }),
        prisma.complaint.findMany({
          orderBy: { createdAt: 'desc' },
          take: 5,
          include: {
            property: { include: { media: { orderBy: { sortOrder: 'asc' }, take: 1 } } },
            complainant: {
              select: {
                id: true,
                email: true,
                role: true,
                studentProfile: { select: { fullName: true } },
                landlordProfile: { select: { fullName: true } },
              },
            },
          },
        }),
        prisma.property.findMany({
          where: { status: 'PENDING' },
          orderBy: { submittedAt: 'desc' },
          take: 5,
          include: {
            landlord: {
              select: {
                landlordProfile: { select: { fullName: true, businessName: true } },
              },
            },
          },
        }),
        buildRegistrationSeries(prisma, 30),
      ]);

      const openComplaints =
        complaintsPending + complaintsUnderReview + complaintsAwaiting;

      return {
        users: {
          students,
          studentsPending,
          studentsSuspended,
          landlords,
          landlordsPendingVerification,
        },
        properties: {
          total: properties,
          pending: propertiesPending,
          active: propertiesActive,
          rejected: propertiesRejected,
          archived: propertiesArchived,
          reported: propertiesReported,
        },
        complaints: {
          pending: complaintsPending,
          underReview: complaintsUnderReview,
          awaiting: complaintsAwaiting,
          resolved: complaintsResolved,
          rejected: complaintsRejected,
          open: openComplaints,
        },
        engagement: {
          complaintsPending: openComplaints,
          reviewsFlagged,
          reviewsTotal,
          leadsNew,
          leadsTotal,
          bookingsOpen,
        },
        platform: {
          jobsActive,
          couponsActive,
          jobApplicationsNew,
          opportunitySubmissionsPending,
          ledgerProofsPending,
        },
        navBadges: {
          studentsPending,
          landlordsPendingVerification,
          propertiesPending,
          propertiesReported,
          complaintsOpen: openComplaints,
          complaintsPending,
          reviewsFlagged,
          leadsNew,
          jobApplicationsNew,
          opportunitySubmissionsPending,
          ledgerProofsPending,
        },
        recentStudents: recentStudentUsers.map((u) => ({
          id: u.id,
          name: u.studentProfile?.fullName ?? u.email,
          university:
            u.studentProfile?.university?.shortName
            ?? u.studentProfile?.university?.name
            ?? null,
          status: u.status,
          createdAt: u.createdAt,
        })),
        recentComplaints: recentComplaintRows.map((c) => serializeComplaint(c)),
        recentPendingProperties: recentPendingProperties.map((p) => ({
          id: p.id,
          title: p.title,
          city: p.city,
          area: p.area,
          landlordName:
            p.landlord?.landlordProfile?.fullName
            ?? p.landlord?.landlordProfile?.businessName
            ?? null,
          submittedAt: p.submittedAt ?? p.createdAt,
        })),
        analytics: {
          registrationSeries,
        },
        notifications: AdminService._buildNotifications({
          propertiesPending,
          landlordsPendingVerification,
          reviewsFlagged,
          leadsNew,
          jobApplicationsNew,
          openComplaints,
          recentPendingProperties,
          recentComplaintRows,
          recentStudentUsers,
        }),
      };
    } catch (error) {
      logger.error('AdminService.getOverview failed', { error: error.message });
      throw error;
    }
  },
  /**
   * Actionable admin notification feed (read state handled client-side).
   * @param {object} ctx
   */
  _buildNotifications(ctx) {
    const items = [];
    let seq = 1;

    if (ctx.propertiesPending > 0) {
      items.push({
        id: `properties-pending-${seq++}`,
        type: 'property',
        title: 'Listings pending approval',
        body: `${ctx.propertiesPending} listing(s) waiting for review.`,
        href: '/properties/pending',
        createdAt: new Date().toISOString(),
      });
    }

    if (ctx.landlordsPendingVerification > 0) {
      items.push({
        id: `landlords-verify-${seq++}`,
        type: 'landlord',
        title: 'Landlord verification queue',
        body: `${ctx.landlordsPendingVerification} landlord(s) awaiting document review.`,
        href: '/landlords/verification',
        createdAt: new Date().toISOString(),
      });
    }

    if (ctx.reviewsFlagged > 0) {
      items.push({
        id: `reviews-flagged-${seq++}`,
        type: 'review',
        title: 'Flagged reviews',
        body: `${ctx.reviewsFlagged} review(s) flagged for attention.`,
        href: '/properties/reviews/flagged',
        createdAt: new Date().toISOString(),
      });
    }

    if (ctx.leadsNew > 0) {
      items.push({
        id: `leads-new-${seq++}`,
        type: 'lead',
        title: 'New student leads',
        body: `${ctx.leadsNew} new lead(s) from property engagement.`,
        href: '/students/inquiries',
        createdAt: new Date().toISOString(),
      });
    }

    if (ctx.jobApplicationsNew > 0) {
      items.push({
        id: `jobs-apps-${seq++}`,
        type: 'job',
        title: 'New job applications',
        body: `${ctx.jobApplicationsNew} application(s) to review.`,
        href: '/jobs/applications',
        createdAt: new Date().toISOString(),
      });
    }

    if (ctx.ledgerProofsPending > 0) {
      items.push({
        id: `ledger-proofs-${seq++}`,
        type: 'landlord',
        title: 'Ledger payment proofs',
        body: `${ctx.ledgerProofsPending} payment proof(s) awaiting review.`,
        href: '/ledger',
        createdAt: new Date().toISOString(),
      });
    }

    for (const p of ctx.recentPendingProperties ?? []) {
      items.push({
        id: `property-${p.id}`,
        type: 'property',
        title: 'New listing submitted',
        body: `"${p.title}" in ${p.area}, ${p.city}${p.landlordName ? ` — ${p.landlordName}` : ''}.`,
        href: '/properties/pending',
        createdAt: p.submittedAt?.toISOString?.() ?? new Date().toISOString(),
      });
    }

    for (const c of ctx.recentComplaintRows ?? []) {
      if (c.status === 'AWAITING_RESPONSE' || c.status === 'PENDING') {
        items.push({
          id: `complaint-${c.id}`,
          type: 'complaint',
          title: c.status === 'AWAITING_RESPONSE' ? 'Complaint awaiting response' : 'New complaint',
          body: `${c.refNo} — ${c.subject}`,
          href: c.status === 'AWAITING_RESPONSE' ? '/complaints/awaiting' : '/complaints/pending',
          createdAt: c.createdAt?.toISOString?.() ?? new Date().toISOString(),
        });
      }
    }

    for (const u of ctx.recentStudentUsers ?? []) {
      if (u.status === 'PENDING') {
        items.push({
          id: `student-${u.id}`,
          type: 'student',
          title: 'Student account pending',
          body: `${u.studentProfile?.fullName ?? u.email} registered and awaits activation.`,
          href: '/students/pending',
          createdAt: u.createdAt?.toISOString?.() ?? new Date().toISOString(),
        });
      }
    }

    return items
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 12);
  },
};

module.exports = AdminService;
