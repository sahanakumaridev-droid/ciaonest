'use strict';

const areaRepo = require('../../repositories/area.repository');
const cityRepo = require('../../repositories/city.repository');
const { slugify } = require('../../core/utils/slug');
const { buildPaginationMeta } = require('../../core/helpers/pagination.helper');
const { serializeArea } = require('../../core/utils/reference.serializer');
const { NotFoundError, ConflictError, ValidationError } = require('../../core/traits/error.traits');
const { buildReferenceUrl } = require('../../uploads/reference.multer');
const { FEATURED_AREAS_HOME_MAX } = require('./areas.constants');
const logger = require('../../config/logger');

const areaInclude = {
  city: { select: { id: true, name: true, slug: true, thumbnailUrl: true } },
  universities: {
    include: {
      university: { select: { id: true, name: true, shortName: true, slug: true } },
    },
  },
};

const AreasService = {
  async list(filters) {
    try {
      const paginated = filters.paginated !== 'false';
      const where = {};

      if (filters.cityId) where.cityId = filters.cityId;
      if (filters.search) {
        where.OR = [
          { name: { contains: filters.search } },
          { slug: { contains: filters.search } },
        ];
      }
      if (filters.isActive !== undefined) {
        where.isActive = filters.isActive === 'true';
      }
      if (filters.isFeatured !== undefined) {
        where.isFeatured = filters.isFeatured === 'true';
      }

      const orderBy = AreasService._orderBy(filters.sortBy, filters.sortOrder);

      // When paginated=false (admin full list), never apply the query-schema default
      // limit of 50 — that would silently truncate. Only cap featured homepage picks.
      if (!paginated) {
        const take = filters.isFeatured === 'true'
          ? Math.min(Number(filters.limit) || FEATURED_AREAS_HOME_MAX, FEATURED_AREAS_HOME_MAX)
          : undefined;
        const items = await areaRepo.findMany(where, { orderBy, include: areaInclude, take });
        return { items: items.map(serializeArea), paginated: false };
      }

      const result = await areaRepo.findPaginated({
        where,
        orderBy,
        page: filters.page,
        limit: filters.limit,
        include: areaInclude,
      });

      return {
        items: result.data.map(serializeArea),
        paginated: true,
        ...buildPaginationMeta(result.total, result.page, result.limit),
      };
    } catch (error) {
      logger.error('AreasService.list failed', { error: error.message });
      throw error;
    }
  },

  async getById(id) {
    try {
      const area = await areaRepo.findById(id, { include: areaInclude });
      if (!area) throw new NotFoundError('Area', id);
      return serializeArea(area);
    } catch (error) {
      logger.error('AreasService.getById failed', { id, error: error.message });
      throw error;
    }
  },

  async create(data) {
    try {
      const city = await cityRepo.findById(data.cityId);
      if (!city) throw new NotFoundError('City', data.cityId);

      const name = data.name.trim();
      const slug = (data.slug?.trim() || slugify(name)).toLowerCase();

      if (data.isFeatured) {
        await AreasService._assertFeaturedSlot();
      }

      const dup = await areaRepo.findOne({ cityId: data.cityId, slug });
      if (dup) throw new ConflictError('An area with this slug already exists in this city');

      const created = await areaRepo.create({
        cityId: data.cityId,
        name,
        slug,
        description: data.description?.trim() || null,
        isActive: data.isActive ?? true,
        isFeatured: data.isFeatured ?? false,
        sortOrder: data.sortOrder ?? 0,
      });

      if (data.universityIds?.length) {
        await AreasService._syncUniversities(created.id, data.universityIds);
      }

      return this.getById(created.id);
    } catch (error) {
      logger.error('AreasService.create failed', { error: error.message });
      throw error;
    }
  },

  async update(id, data) {
    try {
      await this.getById(id);

      const payload = {};
      if (data.name !== undefined) payload.name = data.name.trim();
      if (data.slug !== undefined) payload.slug = data.slug.trim().toLowerCase();
      if (data.description !== undefined) payload.description = data.description?.trim() || null;
      if (data.isActive !== undefined) payload.isActive = data.isActive;
      if (data.isFeatured !== undefined) {
        if (data.isFeatured) {
          await AreasService._assertFeaturedSlot(id);
        }
        payload.isFeatured = data.isFeatured;
      }
      if (data.sortOrder !== undefined) payload.sortOrder = data.sortOrder;
      if (data.cityId !== undefined) {
        const city = await cityRepo.findById(data.cityId);
        if (!city) throw new NotFoundError('City', data.cityId);
        payload.cityId = data.cityId;
      }

      const existing = await areaRepo.findById(id);
      const cityId = payload.cityId ?? existing.cityId;

      if (payload.slug) {
        const dup = await areaRepo.findOne({ cityId, slug: payload.slug, NOT: { id } });
        if (dup) throw new ConflictError('An area with this slug already exists in this city');
      }

      if (Object.keys(payload).length) {
        await areaRepo.update(id, payload);
      }

      if (data.universityIds !== undefined) {
        await AreasService._syncUniversities(id, data.universityIds);
      }

      return this.getById(id);
    } catch (error) {
      logger.error('AreasService.update failed', { id, error: error.message });
      throw error;
    }
  },

  async remove(id) {
    try {
      await this.getById(id);
      await areaRepo.delete(id);
    } catch (error) {
      logger.error('AreasService.remove failed', { id, error: error.message });
      throw error;
    }
  },

  /** @param {number} id @param {Express.Multer.File|undefined} file */
  async uploadThumbnail(id, file) {
    if (!file) throw new ValidationError('Image file is required');
    try {
      const area = await areaRepo.findById(id);
      if (!area) throw new NotFoundError('Area', id);

      const url = buildReferenceUrl('areas', file.filename);
      await areaRepo.update(id, { thumbnailUrl: url });
      return this.getById(id);
    } catch (error) {
      logger.error('AreasService.uploadThumbnail failed', { id, error: error.message });
      throw error;
    }
  },

  /** @param {number} areaId @param {number[]} universityIds */
  async _syncUniversities(areaId, universityIds) {
    const prisma = areaRepo.db;
    await prisma.areaUniversity.deleteMany({ where: { areaId } });
    if (!universityIds.length) return;
    await prisma.areaUniversity.createMany({
      data: universityIds.map((universityId) => ({ areaId, universityId })),
      skipDuplicates: true,
    });
  },

  _orderBy(sortBy, sortOrder) {
    const dir = sortOrder === 'asc' ? 'asc' : 'desc';
    const allowed = { id: true, name: true, slug: true, sortOrder: true };
    if (sortBy && allowed[sortBy]) return { [sortBy]: dir };
    return [{ sortOrder: 'asc' }, { name: 'asc' }];
  },

  /** @param {number} [excludeId] */
  async _assertFeaturedSlot(excludeId) {
    const count = await areaRepo.db.area.count({
      where: {
        isFeatured: true,
        ...(excludeId ? { NOT: { id: excludeId } } : {}),
      },
    });
    if (count >= FEATURED_AREAS_HOME_MAX) {
      throw new ValidationError(
        `Only ${FEATURED_AREAS_HOME_MAX} areas can be featured on the student homepage`,
      );
    }
  },
};

module.exports = AreasService;
