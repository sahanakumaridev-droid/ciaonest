'use strict';

const { z } = require('zod');
const { validate } = require('../../core/helpers/validate.helper');
const { listQuerySchema } = require('../../core/validators/list.query.schema');

const idParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

const listJobSchema = listQuerySchema.extend({
  status: z.enum(['DRAFT', 'ACTIVE', 'EXPIRED', 'CLOSED']).optional(),
  jobType: z.enum(['INTERNSHIP', 'PART_TIME', 'FULL_TIME', 'CONTRACT_BASE', 'SCHOLARSHIP', 'CAMPUS_JOB']).optional(),
  city: z.string().optional(),
  universityId: z.coerce.number().int().positive().optional(),
});

const createJobSchema = z.object({
  title: z.string().min(3).max(255),
  company: z.string().min(1).max(191),
  description: z.string().min(10),
  requirements: z.string().optional().nullable(),
  jobType: z.enum(['INTERNSHIP', 'PART_TIME', 'FULL_TIME', 'CONTRACT_BASE', 'SCHOLARSHIP', 'CAMPUS_JOB']),
  city: z.string().max(100).optional().nullable(),
  universityId: z.coerce.number().int().positive().optional().nullable(),
  stipend: z.string().max(191).optional().nullable(),
  status: z.enum(['DRAFT', 'ACTIVE', 'EXPIRED', 'CLOSED']).optional(),
  deadline: z.coerce.date().optional().nullable(),
});

const updateJobSchema = createJobSchema.partial();

const applyJobSchema = z.object({
  coverNote: z.string().max(2000).optional().nullable(),
  resumeUrl: z.string().min(1).max(512),
});

const applyJobMultipartSchema = z.object({
  coverNote: z.string().max(2000).optional().nullable(),
  applicantName: z.string().min(2).max(191).optional(),
  applicantEmail: z.string().email().max(191).optional(),
  applicantPhone: z.string().max(30).optional().nullable(),
});

const updateApplicationSchema = z.object({
  status: z.enum(['NEW', 'SHORTLISTED', 'REJECTED', 'HIRED']),
});

const listApplicationSchema = listQuerySchema.extend({
  jobId: z.coerce.number().int().positive().optional(),
  status: z.enum(['NEW', 'SHORTLISTED', 'REJECTED', 'HIRED']).optional(),
});

module.exports = {
  validate,
  idParamSchema,
  listJobSchema,
  createJobSchema,
  updateJobSchema,
  applyJobSchema,
  applyJobMultipartSchema,
  updateApplicationSchema,
  listApplicationSchema,
};
