'use strict';

const { sendTemplatedEmail } = require('../core/services/mail.service');
const logger = require('../config/logger');

/**
 * @param {{ to: string, type: string, data: object }} payload
 */
async function processEmailJob(payload) {
  const { to, type, data } = payload;

  try {
    const result = await sendTemplatedEmail({ to, type, data });
    return { ...result, type, to };
  } catch (error) {
    logger.error('Email job processing failed', { type, to, error: error.message });
    throw error;
  }
}

module.exports = { processEmailJob };
