'use strict';

const homeTestimonialRepo = require('../../repositories/home-testimonial.repository');
const { buildPaginationMeta } = require('../../core/helpers/pagination.helper');
const {
  serializeHomeTestimonial,
  initialsFromName,
} = require('../../core/utils/home-testimonial.serializer');
const { NotFoundError, ValidationError } = require('../../core/traits/error.traits');
const { buildReferenceUrl } = require('../../uploads/reference.multer');
const logger = require('../../config/logger');

const HomeTestimonialsService = {
  async list(filters) {
    try {
      const paginated = filters.paginated !== 'false';
      const where = {};

      if (filters.search) {
        where.OR = [
          { name: { contains: filters.search } },
          { universityLabel: { contains: filters.search } },
          { body: { contains: filters.search } },
        ];
      }
      if (filters.isActive !== undefined) {
        where.isActive = filters.isActive === 'true';
      }

      const orderBy = HomeTestimonialsService._orderBy(filters.sortBy, filters.sortOrder);

      if (!paginated) {
        const items = await homeTestimonialRepo.findMany(where, { orderBy });
        return { items: items.map(serializeHomeTestimonial), paginated: false };
      }

      const result = await homeTestimonialRepo.findPaginated({
        where,
        orderBy,
        page: filters.page,
        limit: filters.limit,
      });

      return {
        items: result.data.map(serializeHomeTestimonial),
        paginated: true,
        ...buildPaginationMeta(result.total, result.page, result.limit),
      };
    } catch (error) {
      logger.error('HomeTestimonialsService.list failed', { error: error.message });
      throw error;
    }
  },

  async getById(id) {
    try {
      const row = await homeTestimonialRepo.findById(id);
      if (!row) throw new NotFoundError('Home testimonial', id);
      return serializeHomeTestimonial(row);
    } catch (error) {
      logger.error('HomeTestimonialsService.getById failed', { id, error: error.message });
      throw error;
    }
  },

  async create(data) {
    try {
      const name = data.name.trim();
      const sortOrder = await HomeTestimonialsService._nextSortOrder();
      const created = await homeTestimonialRepo.create({
        name,
        universityLabel: data.universityLabel.trim(),
        body: data.body.trim(),
        rating: data.rating ?? 5,
        avatarInitials: initialsFromName(name),
        isActive: data.isActive ?? true,
        sortOrder,
      });
      return this.getById(created.id);
    } catch (error) {
      logger.error('HomeTestimonialsService.create failed', { error: error.message });
      throw error;
    }
  },

  async update(id, data) {
    try {
      await this.getById(id);

      const payload = {};
      if (data.name !== undefined) payload.name = data.name.trim();
      if (data.universityLabel !== undefined) payload.universityLabel = data.universityLabel.trim();
      if (data.body !== undefined) payload.body = data.body.trim();
      if (data.rating !== undefined) payload.rating = data.rating;
      if (data.isActive !== undefined) payload.isActive = data.isActive;

      if (payload.name !== undefined) {
        const existing = await homeTestimonialRepo.findById(id);
        if (!existing?.avatarUrl) {
          payload.avatarInitials = initialsFromName(payload.name);
        }
      }

      if (Object.keys(payload).length) {
        await homeTestimonialRepo.update(id, payload);
      }

      return this.getById(id);
    } catch (error) {
      logger.error('HomeTestimonialsService.update failed', { id, error: error.message });
      throw error;
    }
  },

  async remove(id) {
    try {
      await this.getById(id);
      await homeTestimonialRepo.delete(id);
    } catch (error) {
      logger.error('HomeTestimonialsService.remove failed', { id, error: error.message });
      throw error;
    }
  },

  /** @param {number} id @param {Express.Multer.File|undefined} file */
  async uploadAvatar(id, file) {
    if (!file) throw new ValidationError('Image file is required');
    try {
      const row = await homeTestimonialRepo.findById(id);
      if (!row) throw new NotFoundError('Home testimonial', id);

      const url = buildReferenceUrl('testimonials/avatars', file.filename);
      await homeTestimonialRepo.update(id, { avatarUrl: url });
      return this.getById(id);
    } catch (error) {
      logger.error('HomeTestimonialsService.uploadAvatar failed', { id, error: error.message });
      throw error;
    }
  },

  _orderBy(sortBy, sortOrder) {
    const dir = sortOrder === 'asc' ? 'asc' : 'desc';
    const allowed = { id: true, name: true, sortOrder: true, rating: true, createdAt: true };
    if (sortBy && allowed[sortBy]) return { [sortBy]: dir };
    return { createdAt: 'desc' };
  },

  async _nextSortOrder() {
    const row = await homeTestimonialRepo.db.homeTestimonial.findFirst({
      orderBy: { sortOrder: 'desc' },
      select: { sortOrder: true },
    });
    return (row?.sortOrder ?? -1) + 1;
  },
};

module.exports = HomeTestimonialsService;
