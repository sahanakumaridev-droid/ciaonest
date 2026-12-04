'use strict';

const PLACEHOLDER_SMTP_HOSTS = new Set(['smtp.example.com', 'example.com']);

function getSmtpConfig() {
  const port = parseInt(process.env.SMTP_PORT ?? '587', 10);
  const secure = process.env.SMTP_SECURE === 'true' || port === 465;
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS;

  return {
    host: process.env.SMTP_HOST?.trim(),
    port,
    secure,
    auth: user ? { user, pass: pass ?? '' } : undefined,
  };
}

/**
 * True when SMTP should actually send (not log-only).
 * Placeholder hosts from .env.example are treated as unconfigured unless MAIL_ENABLED=true.
 */
function isMailConfigured() {
  const host = process.env.SMTP_HOST?.trim();
  const from = process.env.MAIL_FROM?.trim();
  if (!host || !from) return false;

  const flag = process.env.MAIL_ENABLED?.trim().toLowerCase();
  if (flag === 'false') return false;
  if (flag === 'true') return true;

  return !PLACEHOLDER_SMTP_HOSTS.has(host.toLowerCase());
}

function getMailFrom() {
  const name = process.env.MAIL_FROM_NAME?.trim() || 'CiaoNest';
  const address = process.env.MAIL_FROM?.trim() || 'noreply@ciaonest.com';
  return `"${name}" <${address}>`;
}

function getAdminNotifyEmails() {
  return (process.env.ADMIN_NOTIFY_EMAILS ?? '')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
}

module.exports = {
  getSmtpConfig,
  isMailConfigured,
  getMailFrom,
  getAdminNotifyEmails,
};
