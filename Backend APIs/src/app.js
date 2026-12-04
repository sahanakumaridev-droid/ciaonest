'use strict';

const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const cookieParser = require('cookie-parser');

const corsOptions = require('./core/middleware/cors.config');
const requestIdMiddleware = require('./core/middleware/request-id.middleware');
const httpRequestLogMiddleware = require('./core/middleware/http-request-log.middleware');
const { apiLimiter, authLimiter } = require('./core/middleware/rate-limit.middleware');
const errorMiddleware = require('./core/middleware/error.middleware');
const ResponseTraits = require('./core/traits/response.traits');

const API_PREFIX = process.env.API_PREFIX ?? '/api/v1';

const app = express();

app.set('trust proxy', 1);
app.use(
  helmet({
    // Allow landlord/admin/student apps (different ports) to embed /uploads images.
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  }),
);
app.use(requestIdMiddleware);
app.use(httpRequestLogMiddleware);
app.use(cors(corsOptions));
app.use(compression());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

app.use(`${API_PREFIX}/auth`, authLimiter);
app.use(API_PREFIX, apiLimiter);

const uploadPath = process.env.UPLOAD_DIR ?? './uploads';
app.use(
  '/uploads',
  express.static(uploadPath, {
    setHeaders(res, filePath) {
      const ext = path.extname(filePath).toLowerCase();
      // Force inline display so browsers / download managers don't treat media as attachments
      if (['.mp4', '.webm', '.mov', '.m4v', '.ogg'].includes(ext)) {
        res.setHeader('Content-Disposition', 'inline');
        if (ext === '.mp4' || ext === '.m4v') res.setHeader('Content-Type', 'video/mp4');
        else if (ext === '.webm') res.setHeader('Content-Type', 'video/webm');
        else if (ext === '.mov') res.setHeader('Content-Type', 'video/quicktime');
        else if (ext === '.ogg') res.setHeader('Content-Type', 'video/ogg');
      } else if (['.jpg', '.jpeg', '.png', '.webp', '.gif'].includes(ext)) {
        res.setHeader('Content-Disposition', 'inline');
      }
    },
  }),
);

app.get('/', (_req, res) => {
  res.json({
    service: process.env.APP_NAME ?? 'CiaoNest API',
    endpoints: {
      api: API_PREFIX,
      health: '/health',
    },
  });
});

app.get('/health', async (_req, res) => {
  const prisma = require('./config/database');
  const redis = require('./config/redis');
  const checks = {};

  try {
    await prisma.$connect();
    checks.database = 'ok';
  } catch {
    checks.database = 'unreachable';
  }

  try {
    await redis.ping();
    checks.redis = 'ok';
  } catch {
    checks.redis = 'unreachable';
  }

  const allOk = Object.values(checks).every((v) => v === 'ok');
  return res.status(allOk ? 200 : 503).json({
    status: allOk ? 'ok' : 'degraded',
    uptime_seconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
    checks,
  });
});

app.use(API_PREFIX, require('./modules'));

app.use((_req, res) => {
  return ResponseTraits.error(res, 404, 'NOT_FOUND', 'Route not found');
});

app.use(errorMiddleware);

module.exports = app;
