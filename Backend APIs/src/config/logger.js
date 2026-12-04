'use strict';

const winston = require('winston');
require('winston-daily-rotate-file');

const { combine, timestamp, json, errors } = winston.format;

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL ?? 'info',
  format: combine(
    errors({ stack: true }),
    timestamp(),
    json(),
  ),
  defaultMeta: { service: 'ciaonest-api' },
  transports: [
    new winston.transports.Console(),
    new winston.transports.DailyRotateFile({
      filename: process.env.LOG_FILE_PATH ?? './logs/app-%DATE%.log',
      datePattern: 'YYYY-MM-DD',
      maxFiles: '30d',
      zippedArchive: true,
      enabled: process.env.LOG_TO_FILE === 'true',
    }),
  ],
});

module.exports = logger;
