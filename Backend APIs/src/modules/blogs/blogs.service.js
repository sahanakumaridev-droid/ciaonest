'use strict';

const prisma = require('../../config/database');
const { serializeBlog } = require('../../core/utils/blog.serializer');
const { buildPaginationMeta } = require('../../core/helpers/pagination.helper');
const { slugify } = require('../../core/utils/slug');
const { buildBlogSeoFields, buildExcerpt } = require('../../core/helpers/blog-seo.helper');
const logger = require('../../config/logger');
const { NotFoundError, ConflictError } = require('../../core/traits/error.traits');

async function ensureUniqueSlug(baseTitleOrSlug, excludeId = null) {
  const base = slugify(baseTitleOrSlug || 'post') || 'post';
  let candidate = base;
  let suffix = 1;

  for (;;) {
    const existing = await prisma.blog.findFirst({
      where: {
        slug: candidate,
        ...(excludeId ? { NOT: { id: excludeId } } : {}),
      },
      select: { id: true },
    });
    if (!existing) return candidate;
    candidate = `${base}-${suffix}`;
    suffix += 1;
  }
}

function resolvePublishedAt(existing, nextStatus) {
  if (nextStatus !== 'ACTIVE') return existing?.publishedAt ?? null;
  return existing?.publishedAt ?? new Date();
}

const BlogsService = {
  async list(filters, { isAdmin = false } = {}) {
    try {
      const paginated = filters.paginated !== 'false';
      const where = {};

      if (isAdmin) {
        if (filters.status) where.status = filters.status;
      } else {
        where.status = 'ACTIVE';
      }

      if (filters.category?.trim()) {
        where.category = filters.category.trim();
      }

      if (filters.featured === 'true') where.isFeatured = true;
      if (filters.featured === 'false') where.isFeatured = false;

      if (filters.search?.trim()) {
        const term = filters.search.trim();
        where.AND = [
          {
            OR: [
              { title: { contains: term } },
              { excerpt: { contains: term } },
              { category: { contains: term } },
              { slug: { contains: term } },
            ],
          },
        ];
      }

      const orderBy = [
        { isFeatured: 'desc' },
        { publishedAt: 'desc' },
        { createdAt: filters.sortOrder === 'asc' ? 'asc' : 'desc' },
      ];

      if (!paginated) {
        const rows = await prisma.blog.findMany({ where, orderBy });
        return { items: rows.map(serializeBlog), paginated: false };
      }

      const page = filters.page ?? 1;
      const limit = filters.limit ?? 20;
      const skip = (page - 1) * limit;

      const [total, rows] = await Promise.all([
        prisma.blog.count({ where }),
        prisma.blog.findMany({ where, orderBy, skip, take: limit }),
      ]);

      return {
        items: rows.map(serializeBlog),
        paginated: true,
        ...buildPaginationMeta(total, page, limit),
      };
    } catch (error) {
      logger.error('BlogsService.list failed', { error: error.message });
      throw error;
    }
  },

  async getById(id, { isAdmin = false } = {}) {
    try {
      const row = await prisma.blog.findFirst({ where: { id } });
      if (!row) throw new NotFoundError('Blog', id);
      if (!isAdmin && row.status !== 'ACTIVE') throw new NotFoundError('Blog', id);
      return serializeBlog(row);
    } catch (error) {
      logger.error('BlogsService.getById failed', { id, error: error.message });
      throw error;
    }
  },

  async getBySlug(slug, { isAdmin = false } = {}) {
    try {
      const row = await prisma.blog.findFirst({ where: { slug } });
      if (!row) throw new NotFoundError('Blog', slug);
      if (!isAdmin && row.status !== 'ACTIVE') throw new NotFoundError('Blog', slug);
      return serializeBlog(row);
    } catch (error) {
      logger.error('BlogsService.getBySlug failed', { slug, error: error.message });
      throw error;
    }
  },

  async create(adminId, data) {
    try {
      const status = data.status ?? 'DRAFT';
      const slug = await ensureUniqueSlug(data.slug || data.title);
      const excerpt = buildExcerpt({ excerpt: data.excerpt, content: data.content });
      const publishedAt = resolvePublishedAt(null, status);

      const seo = buildBlogSeoFields(
        {
          title: data.title,
          slug,
          excerpt,
          content: data.content,
          category: data.category,
          tags: data.tags,
          coverImageUrl: data.coverImageUrl,
          status,
          publishedAt,
        },
        {
          metaTitle: data.metaTitle,
          metaDescription: data.metaDescription,
          metaKeywords: data.metaKeywords,
          ogTitle: data.ogTitle,
          ogDescription: data.ogDescription,
          structuredData: data.structuredData,
          robotsIndex: data.robotsIndex,
          robotsFollow: data.robotsFollow,
        },
      );

      const picked = BlogsService._pickData(data);

      const row = await prisma.blog.create({
        data: {
          ...picked,
          title: data.title.trim(),
          slug,
          content: data.content,
          excerpt: seo.excerpt,
          status,
          publishedAt,
          createdById: adminId,
          metaTitle: seo.metaTitle,
          metaDescription: seo.metaDescription,
          metaKeywords: seo.metaKeywords,
          ogTitle: seo.ogTitle,
          ogDescription: seo.ogDescription,
          structuredData: seo.structuredData,
          robotsIndex: seo.robotsIndex,
          robotsFollow: seo.robotsFollow,
        },
      });

      return serializeBlog(row);
    } catch (error) {
      if (error.code === 'P2002') {
        throw new ConflictError('A blog with this slug already exists');
      }
      logger.error('BlogsService.create failed', { error: error.message });
      throw error;
    }
  },

  async update(id, data) {
    try {
      const existing = await prisma.blog.findFirst({ where: { id } });
      if (!existing) throw new NotFoundError('Blog', id);

      const nextStatus = data.status ?? existing.status;
      const nextTitle = data.title !== undefined ? data.title.trim() : existing.title;
      const nextContent = data.content !== undefined ? data.content : existing.content;
      const nextExcerpt = data.excerpt !== undefined
        ? buildExcerpt({ excerpt: data.excerpt, content: nextContent })
        : (existing.excerpt || buildExcerpt({ excerpt: null, content: nextContent }));
      const nextCategory = data.category !== undefined ? data.category : existing.category;
      const nextTags = data.tags !== undefined ? data.tags : existing.tags;
      const nextCover = data.coverImageUrl !== undefined ? data.coverImageUrl : existing.coverImageUrl;
      const nextSlug = data.slug !== undefined && data.slug !== null && data.slug !== ''
        ? await ensureUniqueSlug(data.slug, id)
        : existing.slug;
      const publishedAt = data.status !== undefined
        ? resolvePublishedAt(existing, nextStatus)
        : existing.publishedAt;

      const seo = buildBlogSeoFields(
        {
          title: nextTitle,
          slug: nextSlug,
          excerpt: nextExcerpt,
          content: nextContent,
          category: nextCategory,
          tags: nextTags,
          coverImageUrl: nextCover,
          status: nextStatus,
          publishedAt,
          createdAt: existing.createdAt,
          updatedAt: new Date(),
        },
        {
          metaTitle: data.metaTitle !== undefined ? data.metaTitle : existing.metaTitle,
          metaDescription: data.metaDescription !== undefined
            ? data.metaDescription
            : existing.metaDescription,
          metaKeywords: data.metaKeywords !== undefined
            ? data.metaKeywords
            : existing.metaKeywords,
          ogTitle: data.ogTitle !== undefined ? data.ogTitle : existing.ogTitle,
          ogDescription: data.ogDescription !== undefined
            ? data.ogDescription
            : existing.ogDescription,
          structuredData: data.structuredData !== undefined && data.structuredData !== null
            ? data.structuredData
            : null,
          robotsIndex: data.robotsIndex !== undefined ? data.robotsIndex : undefined,
          robotsFollow: data.robotsFollow !== undefined ? data.robotsFollow : undefined,
        },
      );

      if (data.robotsIndex === undefined && data.status === undefined) {
        seo.robotsIndex = existing.robotsIndex;
      }
      if (data.robotsFollow === undefined && data.status === undefined) {
        seo.robotsFollow = existing.robotsFollow;
      }
      if (data.robotsIndex === undefined && data.status !== undefined) {
        seo.robotsIndex = nextStatus === 'ACTIVE';
      }
      if (data.robotsFollow === undefined && data.status !== undefined) {
        seo.robotsFollow = nextStatus === 'ACTIVE';
      }

      const picked = BlogsService._pickData(data);

      const row = await prisma.blog.update({
        where: { id },
        data: {
          ...picked,
          ...(data.title !== undefined ? { title: nextTitle } : {}),
          ...(data.content !== undefined ? { content: nextContent } : {}),
          ...(data.status !== undefined ? { status: nextStatus, publishedAt } : {}),
          slug: nextSlug,
          excerpt: nextExcerpt,
          metaTitle: seo.metaTitle,
          metaDescription: seo.metaDescription,
          metaKeywords: seo.metaKeywords,
          ogTitle: seo.ogTitle,
          ogDescription: seo.ogDescription,
          structuredData: seo.structuredData,
          robotsIndex: seo.robotsIndex,
          robotsFollow: seo.robotsFollow,
        },
      });

      return serializeBlog(row);
    } catch (error) {
      if (error.code === 'P2002') {
        throw new ConflictError('A blog with this slug already exists');
      }
      logger.error('BlogsService.update failed', { id, error: error.message });
      throw error;
    }
  },

  _pickData(data) {
    const payload = {};
    const fields = [
      'coverImageUrl', 'category', 'tags', 'isFeatured',
    ];
    for (const key of fields) {
      if (data[key] !== undefined) {
        payload[key] = data[key];
      }
    }
    return payload;
  },
};

module.exports = BlogsService;
