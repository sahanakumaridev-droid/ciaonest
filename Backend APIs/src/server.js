'use strict';

require('dotenv').config();

const http = require('http');
const validateConfig = require('./config/index');
validateConfig();

const app = require('./app');
const logger = require('./config/logger');
const { initSocketServer } = require('./realtime/socket.server');

const PORT = process.env.PORT ?? 5000;

require('./jobs/email.job');
require('./jobs/notifications.job');
require('./jobs/ledger-reminders.job');

const { ALL_QUEUES } = require('./config/queue');

async function checkConnections() {
  const prisma = require('./config/database');
  const redis = require('./config/redis');

  const COL = 20;
  const divider = '─'.repeat(60);

  console.log('\n' + divider);
  console.log('  CONNECTIONS');
  console.log(divider);

  try {
    await prisma.$connect();
    const dbUrl = process.env.DATABASE_URL ?? '';
    const dbName = dbUrl.split('/').pop()?.split('?')[0] ?? 'unknown';
    console.log('  ' + 'Database'.padEnd(COL) + '  ✔  Connected     ' + `(${dbName})`);
  } catch (err) {
    console.log('  ' + 'Database'.padEnd(COL) + '  ✘  FAILED        ' + err.message);
  }

  try {
    await redis.ping();
    const redisUrl = process.env.REDIS_URL ?? 'redis://localhost:6379';
    console.log('  ' + 'Redis'.padEnd(COL) + '  ✔  Connected     ' + `(${redisUrl})`);
  } catch (err) {
    console.log('  ' + 'Redis'.padEnd(COL) + '  ✘  FAILED        ' + err.message);
  }

  console.log(divider + '\n');
}

async function printQueueStatus() {
  const COL_NAME = 24;
  const COL_NUM = 8;

  const header = [
    'Queue'.padEnd(COL_NAME),
    'Waiting'.padStart(COL_NUM),
    'Active'.padStart(COL_NUM),
    'Delayed'.padStart(COL_NUM),
    'Failed'.padStart(COL_NUM),
    'Completed'.padStart(COL_NUM + 2),
  ].join('  ');

  const divider = '─'.repeat(header.length);

  console.log('\n' + divider);
  console.log('  QUEUE STATUS');
  console.log(divider);
  console.log('  ' + header);
  console.log('  ' + '─'.repeat(header.length - 2));

  for (const queue of ALL_QUEUES) {
    try {
      const [waiting, active, delayed, failed, completed] = await Promise.all([
        queue.getWaitingCount(),
        queue.getActiveCount(),
        queue.getDelayedCount(),
        queue.getFailedCount(),
        queue.getCompletedCount(),
      ]);

      const failMark = failed > 0 ? ' ⚠' : '';
      const row = [
        queue.name.padEnd(COL_NAME),
        String(waiting).padStart(COL_NUM),
        String(active).padStart(COL_NUM),
        String(delayed).padStart(COL_NUM),
        (String(failed) + failMark).padStart(COL_NUM + (failMark ? 2 : 0)),
        String(completed).padStart(COL_NUM + 2),
      ].join('  ');

      console.log('  ' + row);
    } catch (err) {
      console.log('  ' + queue.name.padEnd(COL_NAME) + '  (unavailable — ' + err.message + ')');
    }
  }

  console.log(divider + '\n');
}

const httpServer = http.createServer(app);
initSocketServer(httpServer);

const server = httpServer.listen(PORT, async () => {
  logger.info('Server started', { port: PORT, env: process.env.NODE_ENV, socket: true });
  await checkConnections();
  await printQueueStatus();
});

const SHUTDOWN_TIMEOUT_MS = 15_000;

async function shutdown(signal) {
  logger.info(`${signal} received — graceful shutdown started`);

  server.close(async () => {
    try {
      const prisma = require('./config/database');
      const redis = require('./config/redis');

      await prisma.$disconnect();
      await redis.quit();

      logger.info('Graceful shutdown complete');
      process.exit(0);
    } catch (err) {
      logger.error('Error during shutdown', { error: err.message });
      process.exit(1);
    }
  });

  setTimeout(() => {
    logger.error('Shutdown timeout exceeded — forcing exit');
    process.exit(1);
  }, SHUTDOWN_TIMEOUT_MS).unref();
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

module.exports = server;
