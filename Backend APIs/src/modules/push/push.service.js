'use strict';

const webpush = require('web-push');
const redis = require('../../config/redis');
const logger = require('../../config/logger');

const SUBS_PREFIX = 'push:subs:';

function isConfigured() {
  return Boolean(
    process.env.VAPID_PUBLIC_KEY &&
    process.env.VAPID_PRIVATE_KEY &&
    process.env.VAPID_SUBJECT,
  );
}

function ensureVapid() {
  if (!isConfigured()) return false;
  webpush.setVapidDetails(
    process.env.VAPID_SUBJECT,
    process.env.VAPID_PUBLIC_KEY,
    process.env.VAPID_PRIVATE_KEY,
  );
  return true;
}

/**
 * @param {number} userId
 * @returns {Promise<object[]>}
 */
async function getSubscriptions(userId) {
  const raw = await redis.get(`${SUBS_PREFIX}${userId}`);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/**
 * @param {number} userId
 * @param {object} subscription - PushSubscription JSON from browser
 */
async function saveSubscription(userId, subscription) {
  if (!subscription?.endpoint) return;

  const list = await getSubscriptions(userId);
  const filtered = list.filter((s) => s.endpoint !== subscription.endpoint);
  filtered.push(subscription);
  await redis.set(`${SUBS_PREFIX}${userId}`, JSON.stringify(filtered));
}

/**
 * @param {number} userId
 * @param {string} endpoint
 */
async function removeSubscription(userId, endpoint) {
  const list = await getSubscriptions(userId);
  const filtered = list.filter((s) => s.endpoint !== endpoint);
  if (filtered.length) {
    await redis.set(`${SUBS_PREFIX}${userId}`, JSON.stringify(filtered));
  } else {
    await redis.del(`${SUBS_PREFIX}${userId}`);
  }
}

/**
 * Send Web Push to all devices for a user (when socket offline / tab closed).
 * @param {number} userId
 * @param {{ title: string, body: string, url?: string, tag?: string }} notification
 */
async function sendToUser(userId, notification) {
  if (!ensureVapid()) return;

  const subs = await getSubscriptions(userId);
  if (!subs.length) return;

  const role = notification.role === 'STUDENT' ? 'STUDENT' : 'LANDLORD';
  const origin = (
    role === 'STUDENT'
      ? process.env.STUDENT_APP_URL ?? 'http://localhost:3000'
      : process.env.LANDLORD_APP_URL ?? 'http://localhost:5174'
  ).replace(/\/$/, '');

  const defaultPath = role === 'STUDENT' ? '/dashboard/messages' : '/messages';
  const path = notification.url ?? defaultPath;
  const absoluteUrl = path.startsWith('http') ? path : `${origin}${path.startsWith('/') ? path : `/${path}`}`;

  const payload = JSON.stringify({
    title: notification.title,
    body: notification.body,
    url: absoluteUrl,
    tag: notification.tag ?? 'ciaonest-message',
  });

  const stale = [];

  await Promise.all(
    subs.map(async (sub) => {
      try {
        await webpush.sendNotification(sub, payload);
      } catch (err) {
        if (err.statusCode === 404 || err.statusCode === 410) {
          stale.push(sub.endpoint);
        } else {
          logger.warn('Web push failed', { userId, status: err.statusCode, message: err.message });
        }
      }
    }),
  );

  for (const endpoint of stale) {
    await removeSubscription(userId, endpoint);
  }
}

const PushService = {
  isConfigured,
  getPublicKey: () => process.env.VAPID_PUBLIC_KEY ?? null,
  saveSubscription,
  removeSubscription,
  sendToUser,
};

module.exports = PushService;
