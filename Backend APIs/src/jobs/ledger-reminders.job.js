'use strict';

const logger = require('../config/logger');
const LedgerService = require('../modules/ledger/ledger.service');

const INTERVAL_MS = 24 * 60 * 60 * 1000;

async function runLedgerReminders() {
  try {
    const result = await LedgerService.processDueReminders();
    if (result.sent > 0) {
      logger.info('Ledger due reminders sent', result);
    }
  } catch (error) {
    logger.error('Ledger reminder job failed', { error: error.message });
  }
}

runLedgerReminders();
setInterval(runLedgerReminders, INTERVAL_MS);

logger.info('Ledger reminders scheduler started (daily)');

module.exports = { runLedgerReminders };
