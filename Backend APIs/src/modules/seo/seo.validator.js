'use strict';

const { z } = require('zod');
const { validate } = require('../../core/helpers/validate.helper');
const { listQuerySchema } = require('../../core/validators/list.query.schema');

const idParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

const listSeoSchema = listQuerySchema.extend({
  pagePath: z.string().max(512).optional(),
  isActive: z.enum(['true', 'false']).optional(),
});

const jsonObjectSchema = z.record(z.string(), z.unknown()).nullable().optional();

const seoBodySchema = z.object({
  pagePath: z.string().min(1).max(512),
  metaTitle: z.string().min(1).max(255),
  metaDescription: z.string().min(1).max(5000),
  metaKeywords: z.string().max(2000).optional().nullable(),
  canonicalUrl: z.string().max(512).optional().nullable(),
  ogTitle: z.string().max(255).optional().nullable(),
  ogDescription: z.string().max(2000).optional().nullable(),
  ogImage: z.string().max(512).optional().nullable(),
  ogType: z.string().max(64).optional().nullable(),
  twitterCard: z.string().max(64).optional().nullable(),
  twitterTitle: z.string().max(255).optional().nullable(),
  twitterDescription: z.string().max(2000).optional().nullable(),
  twitterImage: z.string().max(512).optional().nullable(),
  schemaType: z.string().max(64).optional().nullable(),
  structuredData: jsonObjectSchema,
  breadcrumbJson: jsonObjectSchema,
  robotsIndex: z.boolean().optional(),
  robotsFollow: z.boolean().optional(),
  robotsNoArchive: z.boolean().optional(),
  robotsNoSnippet: z.boolean().optional(),
  robotsMaxSnippet: z.string().max(32).optional().nullable(),
  robotsMaxImagePreview: z.string().max(32).optional().nullable(),
  robotsMaxVideoPreview: z.string().max(32).optional().nullable(),
  isActive: z.boolean().optional(),
});

const updateSeoSchema = seoBodySchema.partial().extend({
  pagePath: z.string().min(1).max(512).optional(),
  metaTitle: z.string().min(1).max(255).optional(),
  metaDescription: z.string().min(1).max(5000).optional(),
});

const publicLookupSchema = z.object({
  pagePath: z.string().min(1).max(512),
});

module.exports = {
  validate,
  idParamSchema,
  listSeoSchema,
  seoBodySchema,
  updateSeoSchema,
  publicLookupSchema,
};
