'use strict';

const prisma = require('../../config/database');
const { serializeSeoPage } = require('../../core/utils/seo.serializer');
const { buildPaginationMeta } = require('../../core/helpers/pagination.helper');
const logger = require('../../config/logger');
const { NotFoundError, ConflictError } = require('../../core/traits/error.traits');

function normalizePagePath(path) {
  const trimmed = String(path).trim();
  if (!trimmed.startsWith('/')) return `/${trimmed}`;
  return trimmed;
}

function buildWhere(filters) {
  const where = {};
  if (filters.isActive === 'true') where.isActive = true;
  if (filters.isActive === 'false') where.isActive = false;
  if (filters.pagePath) where.pagePath = normalizePagePath(filters.pagePath);
  if (filters.search?.trim()) {
    const term = filters.search.trim();
    where.OR = [
      { pagePath: { contains: term } },
      { metaTitle: { contains: term } },
      { metaDescription: { contains: term } },
    ];
  }
  return where;
}

const SeoService = {
  async list(filters) {
    try {
      const paginated = filters.paginated !== 'false';
      const where = buildWhere(filters);
      const orderBy = { updatedAt: filters.sortOrder === 'asc' ? 'asc' : 'desc' };

      if (!paginated) {
        const rows = await prisma.seoPageMetadata.findMany({ where, orderBy });
        return { items: rows.map(serializeSeoPage), paginated: false };
      }

      const page = filters.page ?? 1;
      const limit = filters.limit ?? 25;
      const skip = (page - 1) * limit;

      const [total, rows] = await Promise.all([
        prisma.seoPageMetadata.count({ where }),
        prisma.seoPageMetadata.findMany({ where, orderBy, skip, take: limit }),
      ]);

      return {
        items: rows.map(serializeSeoPage),
        paginated: true,
        ...buildPaginationMeta(total, page, limit),
      };
    } catch (error) {
      logger.error('SeoService.list failed', { error: error.message });
      throw error;
    }
  },

  async getById(id) {
    const row = await prisma.seoPageMetadata.findUnique({ where: { id } });
    if (!row) throw new NotFoundError('SeoPageMetadata', id);
    return serializeSeoPage(row);
  },

  async getByPath(pagePath, { activeOnly = true } = {}) {
    const where = {
      pagePath: normalizePagePath(pagePath),
    };
    if (activeOnly) where.isActive = true;

    const row = await prisma.seoPageMetadata.findFirst({ where });
    return serializeSeoPage(row);
  },

  async create(body) {
    try {
      const pagePath = normalizePagePath(body.pagePath);

      const existing = await prisma.seoPageMetadata.findUnique({
        where: { pagePath },
      });
      if (existing) {
        throw new ConflictError(`SEO entry already exists for ${pagePath}`);
      }

      const row = await prisma.seoPageMetadata.create({
        data: {
          pagePath,
          metaTitle: body.metaTitle.trim(),
          metaDescription: body.metaDescription.trim(),
          metaKeywords: body.metaKeywords?.trim() || null,
          canonicalUrl: body.canonicalUrl?.trim() || null,
          ogTitle: body.ogTitle?.trim() || null,
          ogDescription: body.ogDescription?.trim() || null,
          ogImage: body.ogImage?.trim() || null,
          ogType: body.ogType?.trim() || 'website',
          twitterCard: body.twitterCard?.trim() || 'summary_large_image',
          twitterTitle: body.twitterTitle?.trim() || null,
          twitterDescription: body.twitterDescription?.trim() || null,
          twitterImage: body.twitterImage?.trim() || null,
          schemaType: body.schemaType?.trim() || null,
          structuredData: body.structuredData ?? null,
          breadcrumbJson: body.breadcrumbJson ?? null,
          robotsIndex: body.robotsIndex ?? true,
          robotsFollow: body.robotsFollow ?? true,
          robotsNoArchive: body.robotsNoArchive ?? false,
          robotsNoSnippet: body.robotsNoSnippet ?? false,
          robotsMaxSnippet: body.robotsMaxSnippet?.trim() || null,
          robotsMaxImagePreview: body.robotsMaxImagePreview?.trim() || null,
          robotsMaxVideoPreview: body.robotsMaxVideoPreview?.trim() || null,
          isActive: body.isActive ?? true,
        },
      });

      return serializeSeoPage(row);
    } catch (error) {
      logger.error('SeoService.create failed', { error: error.message });
      throw error;
    }
  },

  async update(id, body) {
    try {
      const current = await prisma.seoPageMetadata.findUnique({ where: { id } });
      if (!current) throw new NotFoundError('SeoPageMetadata', id);

      const pagePath = body.pagePath ? normalizePagePath(body.pagePath) : current.pagePath;

      if (pagePath !== current.pagePath) {
        const clash = await prisma.seoPageMetadata.findUnique({
          where: { pagePath },
        });
        if (clash && clash.id !== id) {
          throw new ConflictError(`SEO entry already exists for ${pagePath}`);
        }
      }

      const row = await prisma.seoPageMetadata.update({
        where: { id },
        data: {
          ...(body.pagePath != null ? { pagePath } : {}),
          ...(body.metaTitle != null ? { metaTitle: body.metaTitle.trim() } : {}),
          ...(body.metaDescription != null ? { metaDescription: body.metaDescription.trim() } : {}),
          ...(body.metaKeywords !== undefined ? { metaKeywords: body.metaKeywords?.trim() || null } : {}),
          ...(body.canonicalUrl !== undefined ? { canonicalUrl: body.canonicalUrl?.trim() || null } : {}),
          ...(body.ogTitle !== undefined ? { ogTitle: body.ogTitle?.trim() || null } : {}),
          ...(body.ogDescription !== undefined ? { ogDescription: body.ogDescription?.trim() || null } : {}),
          ...(body.ogImage !== undefined ? { ogImage: body.ogImage?.trim() || null } : {}),
          ...(body.ogType !== undefined ? { ogType: body.ogType?.trim() || null } : {}),
          ...(body.twitterCard !== undefined ? { twitterCard: body.twitterCard?.trim() || null } : {}),
          ...(body.twitterTitle !== undefined ? { twitterTitle: body.twitterTitle?.trim() || null } : {}),
          ...(body.twitterDescription !== undefined ? {
            twitterDescription: body.twitterDescription?.trim() || null,
          } : {}),
          ...(body.twitterImage !== undefined ? { twitterImage: body.twitterImage?.trim() || null } : {}),
          ...(body.schemaType !== undefined ? { schemaType: body.schemaType?.trim() || null } : {}),
          ...(body.structuredData !== undefined ? { structuredData: body.structuredData } : {}),
          ...(body.breadcrumbJson !== undefined ? { breadcrumbJson: body.breadcrumbJson } : {}),
          ...(body.robotsIndex !== undefined ? { robotsIndex: body.robotsIndex } : {}),
          ...(body.robotsFollow !== undefined ? { robotsFollow: body.robotsFollow } : {}),
          ...(body.robotsNoArchive !== undefined ? { robotsNoArchive: body.robotsNoArchive } : {}),
          ...(body.robotsNoSnippet !== undefined ? { robotsNoSnippet: body.robotsNoSnippet } : {}),
          ...(body.robotsMaxSnippet !== undefined ? { robotsMaxSnippet: body.robotsMaxSnippet?.trim() || null } : {}),
          ...(body.robotsMaxImagePreview !== undefined ? {
            robotsMaxImagePreview: body.robotsMaxImagePreview?.trim() || null,
          } : {}),
          ...(body.robotsMaxVideoPreview !== undefined ? {
            robotsMaxVideoPreview: body.robotsMaxVideoPreview?.trim() || null,
          } : {}),
          ...(body.isActive !== undefined ? { isActive: body.isActive } : {}),
        },
      });

      return serializeSeoPage(row);
    } catch (error) {
      logger.error('SeoService.update failed', { id, error: error.message });
      throw error;
    }
  },

  async remove(id) {
    const current = await prisma.seoPageMetadata.findUnique({ where: { id } });
    if (!current) throw new NotFoundError('SeoPageMetadata', id);
    await prisma.seoPageMetadata.delete({ where: { id } });
    return { deleted: true };
  },
};

module.exports = SeoService;
