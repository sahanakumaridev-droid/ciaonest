'use strict';

const { Queue } = require('bullmq');
const logger = require('./logger');
const redis = require('./redis');

const connection = { connection: redis };

const emailQueue = new Queue('email', connection);
const notificationsQueue = new Queue('notifications', connection);

function attachFailureAlert(queue) {
  queue.on('error', (error) => {
    logger.error('Queue error', { queue: queue.name, error: error.message });
  });

  queue.on('failed', (job, error) => {
    logger.error('Queue job failed', {
      queue: queue.name,
      job: job?.name,
      error: error.message,
    });
  });
}

const ALL_QUEUES = [emailQueue, notificationsQueue];
ALL_QUEUES.forEach(attachFailureAlert);

module.exports = {
  emailQueue,
  notificationsQueue,
  ALL_QUEUES,
};
