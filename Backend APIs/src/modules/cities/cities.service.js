'use strict';

const cityRepo = require('../../repositories/city.repository');
const { slugify } = require('../../core/utils/slug');
const { buildPaginationMeta } = require('../../core/helpers/pagination.helper');
const { serializeCity } = require('../../core/utils/reference.serializer');
const { NotFoundError, ConflictError, ValidationError } = require('../../core/traits/error.traits');
const { buildReferenceUrl } = require('../../uploads/reference.multer');
const logger = require('../../config/logger');

const cityInclude = {
  _count: { select: { areas: true, universities: true } },
};

const CitiesService = {
  /**
   * @param {object} filters
   */
  async list(filters) {
    try {
      const paginated = filters.paginated !== 'false';
      const where = {};

      if (filters.search) {
        where.OR = [
          { name: { contains: filters.search } },
          { slug: { contains: filters.search } },
        ];
      }
      if (filters.isActive !== undefined) {
        where.isActive = filters.isActive === 'true';
      }
      if (filters.phase !== undefined) {
        where.phase = filters.phase;
      }

      const orderBy = CitiesService._orderBy(filters.sortBy, filters.sortOrder);

      if (!paginated) {
        const items = await cityRepo.findMany(where, { orderBy, include: cityInclude });
        return { items: items.map(serializeCity), paginated: false };
      }

      const result = await cityRepo.findPaginated({
        where,
        orderBy,
        page: filters.page,
        limit: filters.limit,
        include: cityInclude,
      });

      return {
        items: result.data.map(serializeCity),
        paginated: true,
        ...buildPaginationMeta(result.total, result.page, result.limit),
      };
    } catch (error) {
      logger.error('CitiesService.list failed', { error: error.message });
      throw error;
    }
  },

  /** @param {number} id */
  async getById(id) {
    try {
      const city = await cityRepo.findById(id, { include: cityInclude });
      if (!city) throw new NotFoundError('City', id);
      return serializeCity(city);
    } catch (error) {
      logger.error('CitiesService.getById failed', { id, error: error.message });
      throw error;
    }
  },

  /** @param {object} data */
  async create(data) {
    try {
      const name = data.name.trim();
      const slug = slugify(name).toLowerCase();

      const dup = await cityRepo.findOne({
        OR: [{ name }, { slug }],
      });
      if (dup) throw new ConflictError('A city with this name or slug already exists');

      const created = await cityRepo.create({
        name,
        slug,
        isActive: data.isActive ?? true,
      });

      return serializeCity({ ...created, _count: { areas: 0, universities: 0 } });
    } catch (error) {
      logger.error('CitiesService.create failed', { error: error.message });
      throw error;
    }
  },

  /** @param {number} id @param {object} data */
  async update(id, data) {
    try {
      await this.getById(id);

      const payload = {};
      if (data.name !== undefined) {
        payload.name = data.name.trim();
        payload.slug = slugify(payload.name).toLowerCase();
      }
      if (data.isActive !== undefined) payload.isActive = data.isActive;

      if (payload.name || payload.slug) {
        const dup = await cityRepo.findOne({
          OR: [
            ...(payload.name ? [{ name: payload.name }] : []),
            ...(payload.slug ? [{ slug: payload.slug }] : []),
          ],
          NOT: { id },
        });
        if (dup) throw new ConflictError('A city with this name or slug already exists');
      }

      await cityRepo.update(id, payload);
      return this.getById(id);
    } catch (error) {
      logger.error('CitiesService.update failed', { id, error: error.message });
      throw error;
    }
  },

  /** @param {number} id */
  async remove(id) {
    try {
      await this.getById(id);
      await cityRepo.delete(id);
    } catch (error) {
      logger.error('CitiesService.remove failed', { id, error: error.message });
      throw error;
    }
  },

  /** @param {number} id @param {Express.Multer.File|undefined} file */
  async uploadThumbnail(id, file) {
    if (!file) throw new ValidationError('Image file is required');
    try {
      await this.getById(id);
      const url = buildReferenceUrl('cities', file.filename);
      await cityRepo.update(id, { thumbnailUrl: url });
      return this.getById(id);
    } catch (error) {
      logger.error('CitiesService.uploadThumbnail failed', { id, error: error.message });
      throw error;
    }
  },

  _orderBy(sortBy, sortOrder) {
    const dir = sortOrder === 'asc' ? 'asc' : 'desc';
    const allowed = { id: true, name: true, slug: true };
    if (sortBy && allowed[sortBy]) return { [sortBy]: dir };
    return { name: 'asc' };
  },
};

module.exports = CitiesService;
