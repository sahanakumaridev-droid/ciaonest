'use strict';

const prisma = require('../../config/database');
const propertyRepo = require('../../repositories/property.repository');
const { PROPERTY_INCLUDE } = require('../../repositories/property.repository');
const { slugify, slugWithSuffix } = require('../../core/utils/slug');
const { serializeProperty, customAmenitiesForDb } = require('../../core/utils/property.serializer');
const { buildPaginationMeta } = require('../../core/helpers/pagination.helper');
const { buildPublicMediaUrl, propertyDir } = require('../../uploads/property.multer');
const { watermarkPropertyUploads } = require('../../core/helpers/watermark.helper');
const logger = require('../../config/logger');
const {
  NotFoundError,
  ForbiddenError,
  BadRequestError,
  ConflictError,
} = require('../../core/traits/error.traits');
const {
  REPORT_ESCALATION_THRESHOLD,
  parsePendingReports,
  appendPendingReport,
  buildReportSummary,
} = require('../../core/helpers/property-reports.helper');
const { deriveOccupancyStatus } = require('../../core/helpers/occupancy.helper');
const { notifyLandlordListingStatusChange } = require('../../core/helpers/listing-notification.helper');
const {
  syncPropertySeo,
  deactivatePropertySeo,
  removePropertySeo,
} = require('../../core/helpers/property-seo.helper');

const PropertiesService = {
  /**
   * Serialize property for the requesting viewer (landlord contact included for listings).
   * @param {object} property
   * @param {{ userId?: number, userRole?: string }} [auth]
   * @param {object} [extra]
   */
  _serializeForViewer(property, auth, extra = {}) {
    return serializeProperty(property, {
      ...extra,
      hideLandlordContact: false,
    });
  },

  /**
   * Build Prisma where clause from role + filters.
   * @param {{ userId?: number, userRole?: string }} auth
   * @param {object} filters
   */
  _buildListWhere(auth, filters) {
    const where = {};

    if (auth.userRole === 'LANDLORD') {
      where.landlordId = auth.userId;
    } else if (auth.userRole === 'ADMIN') {
      if (filters.landlordId) where.landlordId = filters.landlordId;
    } else {
      where.status = 'ACTIVE';
    }

    if (filters.status) {
      const statuses = filters.status.split(',').map((s) => s.trim().toUpperCase());
      where.status = statuses.length === 1 ? statuses[0] : { in: statuses };
    }

    let city = typeof filters.city === 'string' ? filters.city.trim() : '';
    let area = typeof filters.area === 'string' ? filters.area.trim() : '';
    if (area.includes(',')) {
      const parts = area.split(',').map((part) => part.trim()).filter(Boolean);
      if (parts.length >= 2) {
        area = parts[0];
        if (!city) city = parts[parts.length - 1];
      }
    }
    if (city) where.city = { contains: city };
    if (area) where.area = { contains: area };
    if (filters.propertyType) where.propertyType = filters.propertyType;
    if (filters.genderType) where.genderType = filters.genderType;
    if (filters.universityId) {
      where.universities = { some: { universityId: filters.universityId } };
    }
    if (filters.isFeatured !== undefined) {
      where.isFeatured = filters.isFeatured === 'true';
    }

    if (filters.minRent !== undefined || filters.maxRent !== undefined) {
      where.monthlyRent = {};
      if (filters.minRent !== undefined) where.monthlyRent.gte = filters.minRent;
      if (filters.maxRent !== undefined) where.monthlyRent.lte = filters.maxRent;
    }

    if (filters.search) {
      where.OR = [
        { title: { contains: filters.search } },
        { area: { contains: filters.search } },
        { city: { contains: filters.search } },
        { description: { contains: filters.search } },
      ];
    }

    if (filters.submittedFrom || filters.submittedTo) {
      where.submittedAt = {};
      if (filters.submittedFrom) {
        where.submittedAt.gte = new Date(filters.submittedFrom);
      }
      if (filters.submittedTo) {
        const end = new Date(filters.submittedTo);
        end.setHours(23, 59, 59, 999);
        where.submittedAt.lte = end;
      }
    }

    return where;
  },

  /**
   * @param {{ userId?: number, userRole?: string }} auth
   * @param {object} filters
   */
  async list(auth, filters) {
    try {
      const paginated = filters.paginated !== 'false';
      const where = PropertiesService._buildListWhere(auth, filters);
      const orderBy = PropertiesService._orderBy(filters.sortBy, filters.sortOrder);

      if (!paginated) {
        const rows = await propertyRepo.findMany(where, {
          orderBy,
          include: PROPERTY_INCLUDE,
        });
        const items = await PropertiesService._attachSavedFlags(rows, auth);
        return {
          items: items.map((p) => PropertiesService._serializeForViewer(p, auth, { isSaved: p._isSaved })),
          paginated: false,
        };
      }

      const result = await propertyRepo.findPaginated({
        where,
        orderBy,
        page: filters.page,
        limit: filters.limit,
        include: PROPERTY_INCLUDE,
      });

      const items = await PropertiesService._attachSavedFlags(result.data, auth);

      return {
        items: items.map((p) => PropertiesService._serializeForViewer(p, auth, { isSaved: p._isSaved })),
        paginated: true,
        ...buildPaginationMeta(result.total, result.page, result.limit),
      };
    } catch (error) {
      logger.error('PropertiesService.list failed', { error: error.message });
      throw error;
    }
  },

  /** @param {number} id @param {{ userId?: number, userRole?: string }} auth */
  async getById(id, auth) {
    try {
      const property = await propertyRepo.findByIdDetailed(id);
      if (!property) throw new NotFoundError('Property', id);
      PropertiesService._assertCanView(property, auth);
      PropertiesService._incrementViewIfPublic(property, auth);
      const isSaved = await PropertiesService._isSaved(auth, property.id);
      return PropertiesService._serializeForViewer(property, auth, { isSaved });
    } catch (error) {
      logger.error('PropertiesService.getById failed', { id, error: error.message });
      throw error;
    }
  },

  /** @param {string} slug @param {{ userId?: number, userRole?: string }} auth */
  async getBySlug(slug, auth) {
    try {
      const property = await propertyRepo.findBySlug(slug);
      if (!property) throw new NotFoundError('Property');
      PropertiesService._assertCanView(property, auth);
      PropertiesService._incrementViewIfPublic(property, auth);
      const isSaved = await PropertiesService._isSaved(auth, property.id);
      return PropertiesService._serializeForViewer(property, auth, { isSaved });
    } catch (error) {
      logger.error('PropertiesService.getBySlug failed', { slug, error: error.message });
      throw error;
    }
  },

  /** @param {object} data @param {number} landlordId */
  async create(data, landlordId) {
    try {
      const slug = await PropertiesService._uniqueSlug(data.slug || data.title);
      const totalRooms = data.totalRooms ?? 1;
      const availableRooms = data.availableRooms ?? totalRooms;
      const occupancyStatus = data.occupancyStatus
        ?? deriveOccupancyStatus(totalRooms, availableRooms);

      const universityIds = await PropertiesService._resolveUniversityIds(data);
      const nearestUniversity = await PropertiesService._nearestUniversityLabel(
        universityIds,
        data.nearestUniversity,
      );

      const property = await prisma.$transaction(async (tx) => {
        const row = await tx.property.create({
          data: {
            landlordId,
            universityId: universityIds[0] ?? null,
            title: data.title.trim(),
            slug,
            description: data.description.trim(),
            propertyType: data.propertyType,
            genderType: data.genderType,
            city: data.city.trim(),
            area: data.area.trim(),
            address: data.address?.trim() || null,
            nearestUniversity,
            distanceKm: data.distanceKm ?? null,
            monthlyRent: data.monthlyRent,
            securityDeposit: data.securityDeposit ?? null,
            totalRooms,
            availableRooms,
            occupancyStatus,
            status: 'DRAFT',
            latitude: data.latitude ?? null,
            longitude: data.longitude ?? null,
            customAmenities: customAmenitiesForDb(data.customAmenities),
          },
          include: PROPERTY_INCLUDE,
        });

        await propertyRepo.setAmenities(row.id, data.amenities ?? [], tx);
        await propertyRepo.setUniversities(row.id, universityIds, tx);
        return propertyRepo.withTx(tx).findByIdDetailed(row.id);
      });

      await syncPropertySeo(property);

      return PropertiesService._serializeForViewer(property, {
        userId: landlordId,
        userRole: 'LANDLORD',
      });
    } catch (error) {
      logger.error('PropertiesService.create failed', { error: error.message });
      throw error;
    }
  },

  /** @param {number} id @param {object} data @param {{ userId: number, userRole: string }} auth */
  async update(id, data, auth) {
    try {
      const property = await PropertiesService._getForMutation(id, auth);

      if (auth.userRole === 'LANDLORD' && property.status === 'ARCHIVED') {
        throw new BadRequestError('Archived listings cannot be edited');
      }

      const payload = PropertiesService._pickUpdatePayload(data);

      if (payload.totalRooms !== undefined || payload.availableRooms !== undefined) {
        const total = payload.totalRooms ?? property.totalRooms;
        const available = payload.availableRooms ?? property.availableRooms;
        payload.occupancyStatus = deriveOccupancyStatus(total, available);
      }

      if (payload.slug) {
        const taken = await propertyRepo.slugExists(payload.slug, id);
        if (taken) throw new ConflictError('Slug is already in use');
      }

      const shouldSyncUniversities = data.universityIds !== undefined || data.universityId !== undefined;
      let universityIds = null;
      if (shouldSyncUniversities) {
        universityIds = await PropertiesService._resolveUniversityIds(data);
        payload.universityId = universityIds[0] ?? null;
        payload.nearestUniversity = await PropertiesService._nearestUniversityLabel(
          universityIds,
          data.nearestUniversity,
        );
      }

      const updated = await prisma.$transaction(async (tx) => {
        if (data.amenities) {
          await propertyRepo.setAmenities(id, data.amenities, tx);
        }
        if (shouldSyncUniversities) {
          await propertyRepo.setUniversities(id, universityIds, tx);
        }

        await tx.property.update({
          where: { id },
          data: payload,
        });

        return propertyRepo.withTx(tx).findByIdDetailed(id);
      });

      await syncPropertySeo(updated, {
        previousSlug: payload.slug && payload.slug !== property.slug ? property.slug : null,
      });

      return PropertiesService._serializeForViewer(updated, auth);
    } catch (error) {
      logger.error('PropertiesService.update failed', { id, error: error.message });
      throw error;
    }
  },

  /** @param {number} id @param {{ userId: number, userRole: string }} auth */
  async remove(id, auth) {
    try {
      const property = await PropertiesService._getForMutation(id, auth);
      if (auth.userRole === 'LANDLORD' && !['DRAFT', 'REJECTED'].includes(property.status)) {
        throw new BadRequestError('Only draft or rejected listings can be deleted');
      }
      await removePropertySeo(property.slug);
      await propertyRepo.delete(id);
    } catch (error) {
      logger.error('PropertiesService.remove failed', { id, error: error.message });
      throw error;
    }
  },

  /** Landlord: DRAFT|REJECTED → PENDING */
  async submit(id, landlordId) {
    try {
      const property = await propertyRepo.findByIdDetailed(id);
      if (!property || property.landlordId !== landlordId) {
        throw new NotFoundError('Property', id);
      }
      if (!['DRAFT', 'REJECTED'].includes(property.status)) {
        throw new BadRequestError('Only draft or rejected listings can be submitted');
      }

      if (!property.address?.trim()) {
        throw new BadRequestError('Building address is required before submission');
      }
      if (property.latitude == null || property.longitude == null) {
        throw new BadRequestError('Map location (latitude and longitude) is required before submission');
      }

      const imageCount = (property.media ?? []).filter((m) => m.type === 'IMAGE').length;
      if (imageCount < 1) {
        throw new BadRequestError('At least one property photo is required before submission');
      }

      const previousStatus = property.status;

      const updated = await propertyRepo.update(id, {
        status: 'PENDING',
        submittedAt: new Date(),
        rejectionReason: null,
      }, { include: PROPERTY_INCLUDE });

      await syncPropertySeo(updated);

      await notifyLandlordListingStatusChange({
        property: updated,
        previousStatus,
        newStatus: 'PENDING',
      });

      return PropertiesService._serializeForViewer(updated, {
        userId: landlordId,
        userRole: 'LANDLORD',
      });
    } catch (error) {
      logger.error('PropertiesService.submit failed', { id, error: error.message });
      throw error;
    }
  },

  /** Admin: PENDING → ACTIVE */
  async approve(id) {
    try {
      return PropertiesService._adminTransition(id, 'PENDING', 'ACTIVE', {
        approvedAt: new Date(),
        rejectionReason: null,
      });
    } catch (error) {
      logger.error('PropertiesService.approve failed', { id, error: error.message });
      throw error;
    }
  },

  /** Admin: PENDING → REJECTED */
  async reject(id, rejectionReason) {
    try {
      return PropertiesService._adminTransition(id, 'PENDING', 'REJECTED', {
        rejectionReason,
        approvedAt: null,
      });
    } catch (error) {
      logger.error('PropertiesService.reject failed', { id, error: error.message });
      throw error;
    }
  },

  /** Admin: REPORTED → ACTIVE (dismiss all verified reports) */
  async dismissReport(id) {
    try {
      const property = await propertyRepo.findByIdDetailed(id);
      if (!property) throw new NotFoundError('Property', id);
      if (property.status !== 'REPORTED') {
        throw new BadRequestError('Property is not in reported status');
      }

      await propertyRepo.updateReportState(id, {
        status: 'ACTIVE',
        rejectionReason: null,
        reportCount: 0,
        pendingReports: [],
      });
      const updated = await propertyRepo.findByIdDetailed(id);
      await syncPropertySeo(updated);
      await notifyLandlordListingStatusChange({
        property: updated,
        previousStatus: 'REPORTED',
        newStatus: 'ACTIVE',
      });
      return PropertiesService._serializeForViewer(
        await propertyRepo.attachReportFields(updated),
        { userRole: 'ADMIN' },
      );
    } catch (error) {
      logger.error('PropertiesService.dismissReport failed', { id, error: error.message });
      throw error;
    }
  },

  /** Admin: listings with student reports awaiting verification */
  async listReportQueue(auth) {
    try {
      if (auth.userRole !== 'ADMIN') throw new ForbiddenError();

      const rows = await prisma.property.findMany({
        where: { status: 'ACTIVE' },
        orderBy: { updatedAt: 'desc' },
        include: PROPERTY_INCLUDE,
      });

      const withReports = await Promise.all(rows.map((p) => propertyRepo.attachReportFields(p)));
      const items = withReports
        .filter((p) => parsePendingReports(p.pendingReports).length > 0)
        .map((p) => PropertiesService._serializeForViewer(p, auth));

      return { items, paginated: false };
    } catch (error) {
      logger.error('PropertiesService.listReportQueue failed', { error: error.message });
      throw error;
    }
  },

  /** Admin: verify one pending student report */
  async verifyPendingReport(id, studentId) {
    try {
      const property = await propertyRepo.attachReportFields(
        await propertyRepo.findByIdDetailed(id),
      );
      if (!property) throw new NotFoundError('Property', id);

      const pending = parsePendingReports(property.pendingReports);
      const index = pending.findIndex((r) => r.studentId === studentId);
      if (index === -1) {
        throw new NotFoundError('Pending report for this student');
      }

      const verified = pending[index];
      const nextPending = pending.filter((r) => r.studentId !== studentId);
      const nextReportCount = (property.reportCount ?? 0) + 1;

      const verifiedReasons = [];
      if (property.rejectionReason && property.status === 'REPORTED') {
        verifiedReasons.push(property.rejectionReason);
      }
      verifiedReasons.push(verified.reason);

      const shouldEscalate = nextReportCount >= REPORT_ESCALATION_THRESHOLD;
      const previousStatus = property.status;
      const payload = {
        reportCount: nextReportCount,
        pendingReports: nextPending,
        ...(shouldEscalate
          ? {
              status: 'REPORTED',
              rejectionReason: buildReportSummary(verifiedReasons),
            }
          : {}),
      };

      await propertyRepo.updateReportState(id, payload);
      const updated = await propertyRepo.attachReportFields(
        await propertyRepo.findByIdDetailed(id),
      );
      if (shouldEscalate) {
        await notifyLandlordListingStatusChange({
          property: updated,
          previousStatus,
          newStatus: 'REPORTED',
          rejectionReason: buildReportSummary(verifiedReasons),
        });
      }
      return PropertiesService._serializeForViewer(updated, { userRole: 'ADMIN' });
    } catch (error) {
      logger.error('PropertiesService.verifyPendingReport failed', { id, studentId, error: error.message });
      throw error;
    }
  },

  /** Admin: dismiss one pending student report (not counted) */
  async dismissPendingReport(id, studentId) {
    try {
      const property = await propertyRepo.attachReportFields(
        await propertyRepo.findByIdDetailed(id),
      );
      if (!property) throw new NotFoundError('Property', id);

      const pending = parsePendingReports(property.pendingReports);
      const nextPending = pending.filter((r) => r.studentId !== studentId);
      if (nextPending.length === pending.length) {
        throw new NotFoundError('Pending report for this student');
      }

      await propertyRepo.updateReportState(id, { pendingReports: nextPending });
      const updated = await propertyRepo.attachReportFields(
        await propertyRepo.findByIdDetailed(id),
      );
      return PropertiesService._serializeForViewer(updated, { userRole: 'ADMIN' });
    } catch (error) {
      logger.error('PropertiesService.dismissPendingReport failed', { id, studentId, error: error.message });
      throw error;
    }
  },

  /** Admin: toggle featured on ACTIVE listings */
  async setFeatured(id, isFeatured) {
    try {
      const property = await propertyRepo.findByIdDetailed(id);
      if (!property) throw new NotFoundError('Property', id);
      if (property.status !== 'ACTIVE') {
        throw new BadRequestError('Only active listings can be featured');
      }

      const updated = await propertyRepo.update(id, { isFeatured }, { include: PROPERTY_INCLUDE });
      return PropertiesService._serializeForViewer(updated, auth);
    } catch (error) {
      logger.error('PropertiesService.setFeatured failed', { id, error: error.message });
      throw error;
    }
  },

  /** Admin or landlord: archive */
  async archive(id, auth) {
    try {
      const property = await PropertiesService._getForMutation(id, auth);
      if (property.status === 'ARCHIVED') {
        throw new BadRequestError('Listing is already archived');
      }

      const previousStatus = property.status;

      const updated = await propertyRepo.update(id, {
        status: 'ARCHIVED',
        archivedAt: new Date(),
        isFeatured: false,
      }, { include: PROPERTY_INCLUDE });

      await deactivatePropertySeo(updated.slug);

      await notifyLandlordListingStatusChange({
        property: updated,
        previousStatus,
        newStatus: 'ARCHIVED',
      });

      return PropertiesService._serializeForViewer(updated, auth);
    } catch (error) {
      logger.error('PropertiesService.archive failed', { id, error: error.message });
      throw error;
    }
  },

  /** @param {number} propertyId @param {Express.Multer.File[]} files @param {number} landlordId */
  async addMedia(propertyId, files, landlordId) {
    try {
      if (!files?.length) throw new BadRequestError('No images uploaded');

      const property = await propertyRepo.findByIdDetailed(propertyId);
      if (!property || property.landlordId !== landlordId) {
        throw new NotFoundError('Property', propertyId);
      }

      await watermarkPropertyUploads(files, propertyDir);

      const maxOrder = property.media
        .filter((m) => m.type === 'IMAGE')
        .reduce((m, x) => Math.max(m, x.sortOrder), -1);

      await prisma.$transaction(
        files.map((file, index) =>
          prisma.propertyMedia.create({
            data: {
              propertyId,
              type: 'IMAGE',
              url: buildPublicMediaUrl(file.filename),
              sortOrder: maxOrder + 1 + index,
            },
          }),
        ),
      );

      const refreshed = await propertyRepo.findByIdDetailed(propertyId);
      await syncPropertySeo(refreshed);
      return PropertiesService._serializeForViewer(refreshed, {
        userId: landlordId,
        userRole: 'LANDLORD',
      });
    } catch (error) {
      logger.error('PropertiesService.addMedia failed', { propertyId, error: error.message });
      throw error;
    }
  },

  /** @param {number} propertyId @param {Express.Multer.File[]} files @param {number} landlordId */
  async addVideos(propertyId, files, landlordId) {
    try {
      if (!files?.length) throw new BadRequestError('No videos uploaded');

      const property = await propertyRepo.findByIdDetailed(propertyId);
      if (!property || property.landlordId !== landlordId) {
        throw new NotFoundError('Property', propertyId);
      }

      const maxOrder = property.media
        .filter((m) => m.type === 'VIDEO')
        .reduce((m, x) => Math.max(m, x.sortOrder), -1);

      await prisma.$transaction(
        files.map((file, index) =>
          prisma.propertyMedia.create({
            data: {
              propertyId,
              type: 'VIDEO',
              url: buildPublicMediaUrl(file.filename),
              sortOrder: maxOrder + 1 + index,
            },
          }),
        ),
      );

      const refreshed = await propertyRepo.findByIdDetailed(propertyId);
      return PropertiesService._serializeForViewer(refreshed, {
        userId: landlordId,
        userRole: 'LANDLORD',
      });
    } catch (error) {
      logger.error('PropertiesService.addVideos failed', { propertyId, error: error.message });
      throw error;
    }
  },

  /** @param {number} propertyId @param {number[]} mediaIds @param {'IMAGE'|'VIDEO'} type @param {number} landlordId */
  async reorderMedia(propertyId, mediaIds, type, landlordId) {
    try {
      const property = await propertyRepo.findByIdDetailed(propertyId);
      if (!property || property.landlordId !== landlordId) {
        throw new NotFoundError('Property', propertyId);
      }

      const items = (property.media ?? []).filter((m) => m.type === type);
      const label = type === 'VIDEO' ? 'video' : 'photo';
      if (!mediaIds?.length) {
        throw new BadRequestError(`Provide the ${label} order`);
      }
      if (mediaIds.length !== items.length) {
        throw new BadRequestError(`${type === 'VIDEO' ? 'Video' : 'Image'} order must include every listing ${label}`);
      }

      const idSet = new Set(items.map((m) => m.id));
      for (const id of mediaIds) {
        if (!idSet.has(id)) {
          throw new BadRequestError(`Invalid ${label} in sort order`);
        }
      }

      await prisma.$transaction(
        mediaIds.map((id, index) =>
          prisma.propertyMedia.update({
            where: { id },
            data: { sortOrder: index },
          }),
        ),
      );

      const refreshed = await propertyRepo.findByIdDetailed(propertyId);
      if (type === 'IMAGE') await syncPropertySeo(refreshed);
      return PropertiesService._serializeForViewer(refreshed, {
        userId: landlordId,
        userRole: 'LANDLORD',
      });
    } catch (error) {
      logger.error('PropertiesService.reorderMedia failed', { propertyId, type, error: error.message });
      throw error;
    }
  },

  /** @param {number} propertyId @param {number} mediaId @param {number} landlordId */
  async removeMedia(propertyId, mediaId, landlordId) {
    try {
      const property = await propertyRepo.findByIdDetailed(propertyId);
      if (!property || property.landlordId !== landlordId) {
        throw new NotFoundError('Property', propertyId);
      }

      const media = await prisma.propertyMedia.findFirst({
        where: { id: mediaId, propertyId },
      });
      if (!media) throw new NotFoundError('Property media', mediaId);

      await prisma.propertyMedia.delete({ where: { id: mediaId } });
      if (media.type === 'IMAGE') {
        const refreshed = await propertyRepo.findByIdDetailed(propertyId);
        await syncPropertySeo(refreshed);
      }
    } catch (error) {
      logger.error('PropertiesService.removeMedia failed', { propertyId, mediaId, error: error.message });
      throw error;
    }
  },

  /** Student: save active property */
  async saveProperty(propertyId, studentId) {
    try {
      const property = await propertyRepo.findById(propertyId);
      if (!property || property.status !== 'ACTIVE') {
        throw new NotFoundError('Property', propertyId);
      }

      const existing = await prisma.savedProperty.findUnique({
        where: { studentId_propertyId: { studentId, propertyId } },
      });

      if (!existing) {
        await prisma.$transaction([
          prisma.savedProperty.create({ data: { studentId, propertyId } }),
          prisma.property.update({
            where: { id: propertyId },
            data: { saveCount: { increment: 1 } },
          }),
        ]);
      }

      return { saved: true };
    } catch (error) {
      logger.error('PropertiesService.saveProperty failed', { propertyId, error: error.message });
      throw error;
    }
  },

  /** Student: unsave */
  async unsaveProperty(propertyId, studentId) {
    try {
      const existing = await prisma.savedProperty.findUnique({
        where: { studentId_propertyId: { studentId, propertyId } },
      });

      if (existing) {
        await prisma.$transaction([
          prisma.savedProperty.delete({
            where: { studentId_propertyId: { studentId, propertyId } },
          }),
          prisma.property.update({
            where: { id: propertyId },
            data: { saveCount: { decrement: 1 } },
          }),
        ]);
      }

      return { saved: false };
    } catch (error) {
      logger.error('PropertiesService.unsaveProperty failed', { propertyId, error: error.message });
      throw error;
    }
  },

  /** Student: list saved properties */
  async listSaved(auth, filters) {
    try {
      const paginated = filters.paginated !== 'false';
      const where = {
        studentId: auth.userId,
        property: { status: 'ACTIVE' },
      };

      if (!paginated) {
        const rows = await prisma.savedProperty.findMany({
          where,
          orderBy: { createdAt: 'desc' },
          include: { property: { include: PROPERTY_INCLUDE } },
        });
        return {
          items: rows.map((r) => PropertiesService._serializeForViewer(r.property, auth, { isSaved: true })),
          paginated: false,
        };
      }

      const page = filters.page ?? 1;
      const limit = filters.limit ?? 50;
      const skip = (page - 1) * limit;

      const [rows, total] = await Promise.all([
        prisma.savedProperty.findMany({
          where,
          orderBy: { createdAt: 'desc' },
          skip,
          take: limit,
          include: { property: { include: PROPERTY_INCLUDE } },
        }),
        prisma.savedProperty.count({ where }),
      ]);

      return {
        items: rows.map((r) => PropertiesService._serializeForViewer(r.property, auth, { isSaved: true })),
        paginated: true,
        ...buildPaginationMeta(total, page, limit),
      };
    } catch (error) {
      logger.error('PropertiesService.listSaved failed', { error: error.message });
      throw error;
    }
  },

  /** Landlord/admin: engagement analytics for a listing (from propertyLead). */
  async getAnalytics(id, auth, filters) {
    try {
      const property = await PropertiesService._getForMutation(id, auth);
      const days = filters.days ?? 30;

      const since = new Date();
      since.setDate(since.getDate() - days);
      since.setHours(0, 0, 0, 0);

      const leads = await prisma.propertyLead.findMany({
        where: {
          propertyId: property.id,
          createdAt: { gte: since },
        },
        select: {
          id: true,
          createdAt: true,
          channel: true,
          studentId: true,
          guestPhone: true,
        },
        orderBy: { createdAt: 'asc' },
      });

      const messageKeys = new Set();
      const seriesMap = new Map();
      let views = 0;
      let saves = 0;

      for (const lead of leads) {
        const dayKey = lead.createdAt.toISOString().slice(0, 10);
        if (!seriesMap.has(dayKey)) {
          seriesMap.set(dayKey, {
            date: dayKey,
            views: 0,
            saves: 0,
            messages: 0,
            engagement: 0,
            _messageKeys: new Set(),
          });
        }
        const bucket = seriesMap.get(dayKey);
        bucket.engagement += 1;

        if (lead.channel === 'VIEW') {
          views += 1;
          bucket.views += 1;
        } else if (lead.channel === 'SAVE') {
          saves += 1;
          bucket.saves += 1;
        } else if (lead.channel === 'MESSAGE') {
          const msgKey = lead.studentId
            ? `s:${lead.studentId}`
            : `g:${lead.guestPhone || lead.id}`;
          messageKeys.add(msgKey);
          if (!bucket._messageKeys.has(msgKey)) {
            bucket._messageKeys.add(msgKey);
            bucket.messages += 1;
          }
        }
      }

      const series = Array.from(seriesMap.values())
        .sort((a, b) => a.date.localeCompare(b.date))
        .map(({ _messageKeys, ...row }) => row);

      const messages = messageKeys.size;

      return {
        propertyId: property.id,
        days,
        totals: {
          views,
          saves,
          messages,
          engagement: leads.length,
          // Legacy fields for older clients
          messageLeads: messages,
        },
        series,
      };
    } catch (error) {
      logger.error('PropertiesService.getAnalytics failed', { id, error: error.message });
      throw error;
    }
  },

  /** Student: report a listing (queued until admin verifies; REPORTED after 3 verified) */
  async report(id, auth, data) {
    try {
      if (auth.userRole !== 'STUDENT') throw new ForbiddenError();

      const property = await propertyRepo.attachReportFields(
        await propertyRepo.findByIdDetailed(id),
      );
      if (!property || property.status !== 'ACTIVE') {
        throw new NotFoundError('Property', id);
      }

      const pending = parsePendingReports(property.pendingReports);
      const { duplicate, pending: nextPending } = appendPendingReport(
        pending,
        auth.userId,
        data.reason.trim(),
      );

      if (duplicate) {
        throw new ConflictError('You have already reported this listing');
      }

      await propertyRepo.updateReportState(id, { pendingReports: nextPending });
      const updated = await propertyRepo.attachReportFields(
        await propertyRepo.findByIdDetailed(id),
      );

      return PropertiesService._serializeForViewer(updated, auth);
    } catch (error) {
      logger.error('PropertiesService.report failed', { id, error: error.message });
      throw error;
    }
  },

  // ── Private helpers ─────────────────────────────────────────────────────

  async _adminTransition(id, fromStatus, toStatus, extra = {}) {
    const property = await propertyRepo.findByIdDetailed(id);
    if (!property) throw new NotFoundError('Property', id);
    if (property.status !== fromStatus) {
      throw new BadRequestError(`Property must be in ${fromStatus} status`);
    }

    const updated = await propertyRepo.update(
      id,
      { status: toStatus, ...extra },
      { include: PROPERTY_INCLUDE },
    );

    if (toStatus === 'ACTIVE') {
      await syncPropertySeo(updated);
    } else if (toStatus === 'REJECTED' || toStatus === 'ARCHIVED') {
      await deactivatePropertySeo(updated.slug);
    } else {
      await syncPropertySeo(updated);
    }

    await notifyLandlordListingStatusChange({
      property: updated,
      previousStatus: fromStatus,
      newStatus: toStatus,
      rejectionReason: extra.rejectionReason ?? updated.rejectionReason ?? null,
    });

    return PropertiesService._serializeForViewer(updated, { userRole: 'ADMIN' });
  },

  async _uniqueSlug(baseSlug) {
    let slug = slugify(baseSlug);
    let n = 0;
    while (await propertyRepo.slugExists(slug)) {
      n += 1;
      slug = slugWithSuffix(slugify(baseSlug), n);
    }
    return slug;
  },

  _pickUpdatePayload(data) {
    const payload = {};
    const fields = [
      'title', 'description', 'propertyType', 'genderType', 'city', 'area', 'address',
      'nearestUniversity', 'universityId', 'distanceKm', 'monthlyRent', 'securityDeposit',
      'totalRooms', 'availableRooms', 'occupancyStatus', 'latitude', 'longitude', 'slug',
      'customAmenities',
    ];
    for (const key of fields) {
      if (data[key] !== undefined) {
        if (key === 'customAmenities') {
          payload[key] = customAmenitiesForDb(data[key]);
        } else {
          payload[key] = typeof data[key] === 'string' ? data[key].trim() : data[key];
        }
      }
    }
    if (payload.slug) payload.slug = payload.slug.toLowerCase();
    return payload;
  },

  /**
   * Normalize universityIds from create/update payloads (supports legacy universityId).
   * @param {object} data
   * @returns {Promise<number[]>}
   */
  async _resolveUniversityIds(data) {
    let ids = [];
    if (Array.isArray(data.universityIds)) {
      ids = data.universityIds;
    } else if (data.universityId != null && data.universityId !== '') {
      ids = [data.universityId];
    }

    ids = [...new Set(
      ids
        .map((id) => Number(id))
        .filter((id) => Number.isInteger(id) && id > 0),
    )];

    if (!ids.length) {
      throw new BadRequestError('Select at least one nearby university');
    }

    const found = await prisma.university.findMany({
      where: { id: { in: ids }, isActive: true },
      select: { id: true },
    });
    if (found.length !== ids.length) {
      throw new BadRequestError('One or more selected universities are invalid');
    }

    return ids;
  },

  /**
   * @param {number[]} universityIds
   * @param {string|null|undefined} fallback
   */
  async _nearestUniversityLabel(universityIds, fallback) {
    if (fallback?.trim()) return fallback.trim();
    if (!universityIds?.length) return null;

    const rows = await prisma.university.findMany({
      where: { id: { in: universityIds } },
      select: { id: true, name: true, shortName: true },
    });
    const byId = new Map(rows.map((row) => [row.id, row]));
    const labels = universityIds
      .map((id) => byId.get(id))
      .filter(Boolean)
      .map((row) => row.shortName || row.name);

    return labels.length ? labels.join(', ') : null;
  },

  _assertCanView(property, auth) {
    if (property.status === 'ACTIVE') return;
    if (auth.userRole === 'ADMIN') return;
    if (auth.userId && property.landlordId === auth.userId) return;
    throw new NotFoundError('Property', property.id);
  },

  async _getForMutation(id, auth) {
    const property = await propertyRepo.findByIdDetailed(id);
    if (!property) throw new NotFoundError('Property', id);

    if (auth.userRole === 'ADMIN') return property;
    if (auth.userRole === 'LANDLORD' && property.landlordId === auth.userId) {
      return property;
    }
    throw new ForbiddenError('You do not have access to this listing');
  },

  _incrementViewIfPublic(property, auth) {
    if (property.status !== 'ACTIVE') return;
    if (auth.userRole === 'LANDLORD' && property.landlordId === auth.userId) return;

    void (async () => {
      const maxAttempts = 3;
      for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
        try {
          await prisma.property.update({
            where: { id: property.id },
            data: { viewCount: { increment: 1 } },
          });
          return;
        } catch (error) {
          const retryable = error?.code === 'P2034';
          if (retryable && attempt < maxAttempts) {
            await new Promise((resolve) => setTimeout(resolve, 30 * attempt));
            continue;
          }
          if (!retryable) {
            logger.warn('PropertiesService._incrementViewIfPublic failed', {
              propertyId: property.id,
              error: error.message,
            });
          }
          return;
        }
      }
    })();
  },

  async _isSaved(auth, propertyId) {
    if (auth.userRole !== 'STUDENT' || !auth.userId) return false;
    const row = await prisma.savedProperty.findUnique({
      where: { studentId_propertyId: { studentId: auth.userId, propertyId } },
    });
    return !!row;
  },

  async _attachSavedFlags(rows, auth) {
    if (auth.userRole !== 'STUDENT' || !auth.userId || !rows.length) {
      return rows.map((p) => ({ ...p, _isSaved: false }));
    }

    const ids = rows.map((p) => p.id);
    const saved = await prisma.savedProperty.findMany({
      where: { studentId: auth.userId, propertyId: { in: ids } },
      select: { propertyId: true },
    });
    const savedSet = new Set(saved.map((s) => s.propertyId));

    return rows.map((p) => ({ ...p, _isSaved: savedSet.has(p.id) }));
  },

  _orderBy(sortBy, sortOrder) {
    const dir = sortOrder === 'asc' ? 'asc' : 'desc';
    const allowed = {
      id: true,
      title: true,
      monthlyRent: true,
      createdAt: true,
      viewCount: true,
      averageRating: true,
    };
    if (sortBy && allowed[sortBy]) return { [sortBy]: dir };
    return { createdAt: 'desc' };
  },
};

module.exports = PropertiesService;
