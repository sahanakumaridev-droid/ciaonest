'use strict';

const AdminService = require('./admin.service');
const AdminNotificationsSync = require('./admin-notifications.sync');
const prisma = require('../../config/database');
const ResponseTraits = require('../../core/traits/response.traits');

const AdminController = {
  async overview(req, res, next) {
    try {
      const data = await AdminService.getOverview();

      if (req.userId) {
        const admin = await prisma.user.findUnique({
          where: { id: req.userId },
          select: { role: true, notificationPrefs: true },
        });
        if (admin?.role === 'ADMIN') {
          await AdminNotificationsSync.syncForAdmin(req.userId, admin.notificationPrefs, {
            propertiesPending: data.properties?.pending ?? 0,
            landlordsPendingVerification: data.users?.landlordsPendingVerification ?? 0,
            reviewsFlagged: data.engagement?.reviewsFlagged ?? 0,
            leadsNew: data.engagement?.leadsNew ?? 0,
            jobApplicationsNew: data.platform?.jobApplicationsNew ?? 0,
            opportunitySubmissionsPending: data.platform?.opportunitySubmissionsPending ?? 0,
            complaintsPending: data.complaints?.pending ?? 0,
            complaintsAwaiting: data.complaints?.awaiting ?? 0,
            propertiesReported: data.properties?.reported ?? 0,
            ledgerProofsPending: data.platform?.ledgerProofsPending ?? 0,
          });
        }
      }

      return ResponseTraits.success(res, data);
    } catch (err) {
      next(err);
    }
  },
};

module.exports = AdminController;
