'use strict';

const nodemailer = require('nodemailer');
const logger = require('../../config/logger');
const { getSmtpConfig, isMailConfigured, getMailFrom } = require('../../config/mail');
const { renderEmail } = require('../../emails/templates');
const { getEmailLogoAttachment, shouldAttachEmailLogo } = require('../../emails/email-logo');

/** @type {import('nodemailer').Transporter | null} */
let transporter = null;

function getTransporter() {
  if (!isMailConfigured()) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport(getSmtpConfig());
  }
  return transporter;
}

/**
 * Send a templated email via SMTP.
 *
 * @param {{ to: string | string[], type: string, data: object, subject?: string }} opts
 * @returns {Promise<{ sent: boolean, channel: string, messageId?: string }>}
 */
async function sendTemplatedEmail({ to, type, data, subject: subjectOverride }) {
  const recipients = Array.isArray(to) ? to : [to];
  const { subject, html, text } = renderEmail(type, data);
  const finalSubject = subjectOverride ?? subject;

  const transport = getTransporter();
  if (!transport) {
    logger.warn('SMTP not configured — email logged only', {
      to: recipients,
      type,
      subject: finalSubject,
      preview: text.slice(0, 160),
    });
    return { sent: true, channel: 'log', type, to: recipients.join(', ') };
  }

  const info = await transport.sendMail({
    from: getMailFrom(),
    to: recipients.join(', '),
    subject: finalSubject,
    html,
    text,
    attachments: shouldAttachEmailLogo(html) ? [getEmailLogoAttachment()] : [],
  });

  logger.info('Email sent via SMTP', {
    to: recipients,
    type,
    messageId: info.messageId,
  });

  return {
    sent: true,
    channel: 'smtp',
    type,
    to: recipients.join(', '),
    messageId: info.messageId,
  };
}

/** Reset transporter (useful in tests). */
function resetTransporter() {
  transporter = null;
}

module.exports = {
  sendTemplatedEmail,
  getTransporter,
  resetTransporter,
};
