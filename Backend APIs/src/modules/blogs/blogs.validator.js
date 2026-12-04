'use strict';

const { z } = require('zod');
const { validate } = require('../../core/helpers/validate.helper');
const { listQuerySchema } = require('../../core/validators/list.query.schema');
const { plainTextFromHtml } = require('../../core/helpers/rich-text.helper');

const statusEnum = z.enum(['DRAFT', 'ACTIVE', 'ARCHIVED']);

const emptyToNull = (schema) =>
  z.preprocess((v) => (v === '' || v === undefined ? null : v), schema.nullable().optional());

const formBoolean = z.preprocess((v) => {
  if (v === undefined || v === null || v === '') return undefined;
  if (typeof v === 'boolean') return v;
  if (v === 'true' || v === '1') return true;
  if (v === 'false' || v === '0') return false;
  return Boolean(v);
}, z.boolean().optional());

const richContentSchema = z
  .string()
  .max(100000)
  .refine((v) => plainTextFromHtml(v).length >= 10, 'Content must be at least 10 characters');

const idParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

const slugParamSchema = z.object({
  slug: z.string().min(1).max(255),
});

const listBlogSchema = listQuerySchema.extend({
  status: statusEnum.optional(),
  category: z.string().optional(),
  featured: z.enum(['true', 'false']).optional(),
  search: z.string().optional(),
});

const createBlogSchema = z.object({
  title: z.string().min(3).max(255),
  slug: emptyToNull(z.string().min(1).max(255)),
  excerpt: emptyToNull(z.string().max(500)),
  content: richContentSchema,
  coverImageUrl: emptyToNull(z.string().max(512)),
  category: emptyToNull(z.string().max(100)),
  tags: z.array(z.string().max(50)).max(20).optional().nullable(),
  status: statusEnum.optional(),
  isFeatured: formBoolean,
  metaTitle: emptyToNull(z.string().max(255)),
  metaDescription: emptyToNull(z.string().max(5000)),
  metaKeywords: emptyToNull(z.string().max(2000)),
  ogTitle: emptyToNull(z.string().max(255)),
  ogDescription: emptyToNull(z.string().max(5000)),
  structuredData: z.any().optional().nullable(),
  robotsIndex: formBoolean,
  robotsFollow: formBoolean,
});

const updateBlogSchema = createBlogSchema.partial();

module.exports = {
  validate,
  idParamSchema,
  slugParamSchema,
  listBlogSchema,
  createBlogSchema,
  updateBlogSchema,
};
