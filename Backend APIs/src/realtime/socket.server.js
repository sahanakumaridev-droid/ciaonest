'use strict';

const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const redis = require('../config/redis');
const logger = require('../config/logger');
const corsOptions = require('../core/middleware/cors.config');

/** @type {import('socket.io').Server|null} */
let io = null;

const ALLOWED_ORIGINS = (
  process.env.CORS_ALLOWED_ORIGINS ??
  process.env.CORS_ORIGINS ??
  ''
)
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

/**
 * Verify JWT access token (same rules as HTTP auth middleware).
 * @param {string} token
 */
async function verifySocketToken(token) {
  if (!token) throw new Error('No token provided');

  const blacklisted = await redis.get(`blacklist:at:${token}`);
  if (blacklisted) throw new Error('Token has been revoked');

  try {
    return jwt.verify(token, process.env.JWT_ACCESS_SECRET);
  } catch (err) {
    if (err.name === 'TokenExpiredError') throw new Error('Token expired');
    throw new Error('Invalid token');
  }
}

/**
 * Attach Socket.IO to the HTTP server.
 * @param {import('http').Server} httpServer
 */
function initSocketServer(httpServer) {
  io = new Server(httpServer, {
    path: '/socket.io',
    cors: {
      origin: ALLOWED_ORIGINS.length ? ALLOWED_ORIGINS : true,
      credentials: true,
      methods: ['GET', 'POST'],
    },
    transports: ['websocket', 'polling'],
  });

  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token ?? socket.handshake.query?.token;
      const payload = await verifySocketToken(token);
      socket.userId = payload.id;
      socket.userRole = payload.role;
      next();
    } catch (err) {
      next(new Error(err.message || 'Unauthorized'));
    }
  });

  io.on('connection', (socket) => {
    const userId = socket.userId;
    socket.join(`user:${userId}`);
    logger.info('Socket connected', { userId, socketId: socket.id });

    socket.on('thread:join', (threadId) => {
      const id = Number(threadId);
      if (id > 0) socket.join(`thread:${id}`);
    });

    socket.on('thread:leave', (threadId) => {
      const id = Number(threadId);
      if (id > 0) socket.leave(`thread:${id}`);
    });

    socket.on('disconnect', (reason) => {
      logger.info('Socket disconnected', { userId, reason });
    });
  });

  logger.info('Socket.IO initialized', { path: '/socket.io' });
  return io;
}

/** @returns {import('socket.io').Server|null} */
function getIO() {
  return io;
}

/**
 * @param {number} userId
 * @returns {Promise<boolean>}
 */
async function isUserOnline(userId) {
  if (!io) return false;
  const sockets = await io.in(`user:${userId}`).fetchSockets();
  return sockets.length > 0;
}

module.exports = {
  initSocketServer,
  getIO,
  isUserOnline,
};
