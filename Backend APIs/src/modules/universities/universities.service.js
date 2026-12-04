'use strict';

const path = require('path');
const universityRepo = require('../../repositories/university.repository');
const cityRepo = require('../../repositories/city.repository');
const { slugify } = require('../../core/utils/slug');
const { buildPaginationMeta } = require('../../core/helpers/pagination.helper');
const { serializeUniversity } = require('../../core/utils/reference.serializer');
const { detectAccentColor, isValidHexColor } = require('../../core/helpers/accent-color.helper');
const { NotFoundError, ConflictError, ValidationError } = require('../../core/traits/error.traits');
const { buildReferenceUrl } = require('../../uploads/reference.multer');
const logger = require('../../config/logger');

const universityInclude = {
  city: { select: { id: true, name: true, slug: true } },
  areas: { include: { area: { select: { id: true, name: true, slug: true } } } },
  _count: { select: { students: true, propertyUniversities: true } },
};

const UniversitiesService = {
  async list(filters) {
    try {
      const paginated = filters.paginated !== 'false';
      const where = {};

      if (filters.search) {
        where.OR = [
          { name: { contains: filters.search } },
          { shortName: { contains: filters.search } },
          { slug: { contains: filters.search } },
          { city: { name: { contains: filters.search } } },
        ];
      }
      if (filters.isActive !== undefined) {
        where.isActive = filters.isActive === 'true';
      }
      if (filters.isFeatured !== undefined) {
        where.isFeatured = filters.isFeatured === 'true';
      }
      if (filters.cityId) {
        where.cityId = filters.cityId;
      } else if (filters.city) {
        where.city = { name: { contains: filters.city } };
      }

      const orderBy = UniversitiesService._orderBy(filters.sortBy, filters.sortOrder);

      if (!paginated) {
        const items = await universityRepo.findMany(where, {
          orderBy,
          include: universityInclude,
        });
        return { items: items.map(serializeUniversity), paginated: false };
      }

      const result = await universityRepo.findPaginated({
        where,
        orderBy,
        page: filters.page,
        limit: filters.limit,
        include: universityInclude,
      });

      return {
        items: result.data.map(serializeUniversity),
        paginated: true,
        ...buildPaginationMeta(result.total, result.page, result.limit),
      };
    } catch (error) {
      logger.error('UniversitiesService.list failed', { error: error.message });
      throw error;
    }
  },

  async getById(id) {
    try {
      const row = await universityRepo.findById(id, { include: universityInclude });
      if (!row) throw new NotFoundError('University', id);
      return serializeUniversity(row);
    } catch (error) {
      logger.error('UniversitiesService.getById failed', { id, error: error.message });
      throw error;
    }
  },

  async create(data) {
    try {
      const name = data.name.trim();
      const slug = (data.slug?.trim() || slugify(data.shortName || name)).toLowerCase();
      const cityId = await UniversitiesService._resolveCityId(data);

      const dup = await universityRepo.findOne({
        OR: [{ slug }, { name }],
      });
      if (dup) throw new ConflictError('A university with this name or slug already exists');

      const created = await universityRepo.create({
        name,
        shortName: data.shortName?.trim() || null,
        cityId,
        slug,
        isActive: data.isActive ?? true,
        isFeatured: data.isFeatured ?? false,
        sortOrder: data.sortOrder ?? 0,
        accentColor: data.accentColor && isValidHexColor(data.accentColor) ? data.accentColor : null,
        accentColorAuto: data.accentColorAuto ?? false,
      });

      if (data.areaIds?.length) {
        await UniversitiesService._syncAreas(created.id, data.areaIds);
      }

      return this.getById(created.id);
    } catch (error) {
      logger.error('UniversitiesService.create failed', { error: error.message });
      throw error;
    }
  },

  async update(id, data) {
    try {
      await this.getById(id);

      const payload = {};
      if (data.name !== undefined) payload.name = data.name.trim();
      if (data.shortName !== undefined) payload.shortName = data.shortName?.trim() || null;
      if (data.slug !== undefined) payload.slug = data.slug.trim().toLowerCase();
      if (data.isActive !== undefined) payload.isActive = data.isActive;
      if (data.isFeatured !== undefined) payload.isFeatured = data.isFeatured;
      if (data.sortOrder !== undefined) payload.sortOrder = data.sortOrder;

      if (data.cityId !== undefined || data.city !== undefined) {
        payload.cityId = await UniversitiesService._resolveCityId(data);
      }

      if (data.accentColor !== undefined) {
        if (data.accentColor && !isValidHexColor(data.accentColor)) {
          throw new ValidationError('accentColor must be a hex color like #1B3A5C');
        }
        payload.accentColor = data.accentColor || null;
      }
      if (data.accentColorAuto !== undefined) {
        payload.accentColorAuto = data.accentColorAuto;
      }

      if (payload.name || payload.slug) {
        const dup = await universityRepo.findOne({
          OR: [
            ...(payload.name ? [{ name: payload.name }] : []),
            ...(payload.slug ? [{ slug: payload.slug }] : []),
          ],
          NOT: { id },
        });
        if (dup) throw new ConflictError('A university with this name or slug already exists');
      }

      if (Object.keys(payload).length) {
        await universityRepo.update(id, payload);
      }

      if (data.areaIds !== undefined) {
        await UniversitiesService._syncAreas(id, data.areaIds);
      }

      return this.getById(id);
    } catch (error) {
      logger.error('UniversitiesService.update failed', { id, error: error.message });
      throw error;
    }
  },

  async remove(id) {
    try {
      await this.getById(id);
      await universityRepo.delete(id);
    } catch (error) {
      logger.error('UniversitiesService.remove failed', { id, error: error.message });
      throw error;
    }
  },

  /** @param {number} id @param {Express.Multer.File|undefined} file @param {{ applyAccent?: boolean }} [opts] */
  async uploadLogo(id, file, opts = {}) {
    if (!file) throw new ValidationError('Image file is required');
    try {
      const row = await universityRepo.findById(id);
      if (!row) throw new NotFoundError('University', id);

      const url = buildReferenceUrl('universities/logos', file.filename);
      const update = { logoUrl: url };

      const applyAccent = opts.applyAccent !== false;
      if (applyAccent) {
        const accent = await detectAccentColor(file.path);
        update.accentColor = accent;
        update.accentColorAuto = true;
      }

      await universityRepo.update(id, update);
      return this.getById(id);
    } catch (error) {
      logger.error('UniversitiesService.uploadLogo failed', { id, error: error.message });
      throw error;
    }
  },

  async uploadThumbnail(id, file) {
    if (!file) throw new ValidationError('Image file is required');
    try {
      const row = await universityRepo.findById(id);
      if (!row) throw new NotFoundError('University', id);
      const url = buildReferenceUrl('universities/thumbnails', file.filename);
      await universityRepo.update(id, { thumbnailUrl: url });
      return this.getById(id);
    } catch (error) {
      logger.error('UniversitiesService.uploadThumbnail failed', { id, error: error.message });
      throw error;
    }
  },

  async detectAccentFromLogo(id) {
    try {
      const row = await universityRepo.findById(id);
      if (!row) throw new NotFoundError('University', id);
      if (!row.logoUrl) throw new ValidationError('Upload a logo first');

      const uploadRoot = path.resolve(process.env.UPLOAD_DIR ?? './uploads');
      const match = row.logoUrl.match(/\/uploads\/(.+)$/);
      if (!match) throw new ValidationError('Could not resolve logo file path');
      const filePath = path.join(uploadRoot, match[1]);
      const accent = await detectAccentColor(filePath);
      await universityRepo.update(id, { accentColor: accent, accentColorAuto: true });
      return this.getById(id);
    } catch (error) {
      logger.error('UniversitiesService.detectAccentFromLogo failed', { id, error: error.message });
      throw error;
    }
  },

  /** @param {object} data */
  async _resolveCityId(data) {
    if (data.cityId) {
      const city = await cityRepo.findById(data.cityId);
      if (!city) throw new NotFoundError('City', data.cityId);
      return data.cityId;
    }
    if (data.city) {
      const name = data.city.trim();
      const city = await cityRepo.findOne({ name });
      if (!city) throw new NotFoundError('City', name);
      return city.id;
    }
    throw new ValidationError('cityId or city is required');
  },

  /** @param {number} universityId @param {number[]} areaIds */
  async _syncAreas(universityId, areaIds) {
    const prisma = universityRepo.db;
    await prisma.areaUniversity.deleteMany({ where: { universityId } });
    if (!areaIds.length) return;
    await prisma.areaUniversity.createMany({
      data: areaIds.map((areaId) => ({ areaId, universityId })),
      skipDuplicates: true,
    });
  },

  _orderBy(sortBy, sortOrder) {
    const dir = sortOrder === 'asc' ? 'asc' : 'desc';
    const allowed = { id: true, name: true, slug: true, createdAt: true, sortOrder: true };
    if (sortBy && allowed[sortBy]) return { [sortBy]: dir };
    return [{ sortOrder: 'asc' }, { name: 'asc' }];
  },
};

module.exports = UniversitiesService;
