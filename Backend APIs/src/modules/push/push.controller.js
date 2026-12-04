'use strict';

const { z } = require('zod');
const PushService = require('./push.service');
const ResponseTraits = require('../../core/traits/response.traits');
const { validate } = require('../../core/helpers/validate.helper');
const { BadRequestError } = require('../../core/traits/error.traits');

const subscriptionSchema = z.object({
  endpoint: z.string().url(),
  expirationTime: z.union([z.number(), z.null()]).optional(),
  keys: z.object({
    p256dh: z.string().min(1),
    auth: z.string().min(1),
  }),
});

const unsubscribeSchema = z.object({
  endpoint: z.string().url(),
});

const PushController = {
  getVapidPublicKey(_req, res) {
    const publicKey = PushService.getPublicKey();
    if (!publicKey) {
      return ResponseTraits.success(res, { enabled: false, publicKey: null });
    }
    return ResponseTraits.success(res, { enabled: true, publicKey });
  },

  async subscribe(req, res, next) {
    try {
      if (!PushService.isConfigured()) {
        throw new BadRequestError('Web push is not configured on the server');
      }
      const subscription = validate(subscriptionSchema, req.body);
      await PushService.saveSubscription(req.userId, subscription);
      return ResponseTraits.success(res, { subscribed: true }, 'Push subscription saved');
    } catch (err) {
      next(err);
    }
  },

  async unsubscribe(req, res, next) {
    try {
      const { endpoint } = validate(unsubscribeSchema, req.body);
      await PushService.removeSubscription(req.userId, endpoint);
      return ResponseTraits.success(res, { unsubscribed: true }, 'Push subscription removed');
    } catch (err) {
      next(err);
    }
  },
};

module.exports = PushController;
