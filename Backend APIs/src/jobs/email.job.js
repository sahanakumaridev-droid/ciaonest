'use strict';

const { Worker } = require('bullmq');
const Redis = require('ioredis');
const logger = require('../config/logger');
const { isMailConfigured } = require('../config/mail');
const { processEmailJob } = require('./email.processor');

const workerRedis = new Redis(process.env.REDIS_URL ?? 'redis://localhost:6379', {
  maxRetriesPerRequest: null,
  enableReadyCheck: false,
});

const emailWorker = new Worker(
  'email',
  async (job) => processEmailJob(job.data),
  {
    connection: workerRedis,
    concurrency: 5,
    limiter: { max: 20, duration: 60_000 },
  },
);

emailWorker.on('completed', (job) => {
  logger.info('Email job completed', { jobId: job.id, name: job.name });
});

emailWorker.on('failed', (job, error) => {
  logger.error('Email job failed', { jobId: job?.id, error: error.message });
});

emailWorker.on('error', (error) => {
  logger.error('Email worker error', { error: error.message });
});

logger.info('Email worker started', {
  concurrency: 5,
  mailMode: isMailConfigured() ? 'smtp' : 'log-only',
  smtpHost: process.env.SMTP_HOST?.trim() || null,
});

module.exports = emailWorker;
