'use strict';

const { Worker } = require('bullmq');
const Redis = require('ioredis');
const logger = require('../config/logger');

const workerRedis = new Redis(process.env.REDIS_URL ?? 'redis://localhost:6379', {
  maxRetriesPerRequest: null,
  enableReadyCheck: false,
});

const notificationsWorker = new Worker(
  'notifications',
  async (job) => {
    logger.info('Notification job processing (stub)', {
      jobId: job.id,
      userId: job.data?.userId,
    });
    return { delivered: false, stub: true };
  },
  {
    connection: workerRedis,
    concurrency: 10,
  },
);

notificationsWorker.on('failed', (job, error) => {
  logger.error('Notification job failed', { jobId: job?.id, error: error.message });
});

notificationsWorker.on('error', (error) => {
  logger.error('Notification worker error', { error: error.message });
});

logger.info('Notifications worker started');

module.exports = notificationsWorker;
