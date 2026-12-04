'use strict';

/**
 * Renders all email templates to a single HTML preview file.
 * Run: node scripts/generate-email-previews.js
 */

const fs = require('node:fs');
const path = require('node:path');
const { renderEmail, EMAIL_TEMPLATES } = require('../src/emails/templates');
const { getEmailLogoDataUri } = require('../src/emails/email-logo');

// Browser previews cannot resolve cid: — embed logo as data URI for this file only.
process.env.EMAIL_LOGO_URL = getEmailLogoDataUri();

const samples = {
  PASSWORD_RESET: { resetUrl: 'https://ciaonest.com/reset-password?token=sample', role: 'STUDENT' },
  WELCOME_LANDLORD: { fullName: 'Ali Khan', loginUrl: 'https://landlord.ciaonest.com' },
  WELCOME_STUDENT: { fullName: 'Sara Ahmed', loginUrl: 'https://ciaonest.com' },
  LANDLORD_VERIFICATION_APPROVED: { fullName: 'Ali Khan', dashboardUrl: 'https://landlord.ciaonest.com' },
  LANDLORD_VERIFICATION_REJECTED: {
    fullName: 'Ali Khan',
    reason: 'CNIC image is blurry — please upload a clear photo of both sides.',
    profileUrl: 'https://landlord.ciaonest.com/profile',
  },
  LANDLORD_LISTING_STATUS_CHANGED: {
    fullName: 'Ali Khan',
    listingTitle: 'Room near FAST Islamabad',
    previousStatus: 'Pending approval',
    newStatus: 'Live',
    listingUrl: 'https://landlord.ciaonest.com/listings/active',
    subject: 'Your listing is now live — Room near FAST Islamabad',
    emailTitle: 'Listing approved',
    messageHtml: '<p style="margin:0 0 16px 0;font-family:\'Inter\',sans-serif;">Great news — your listing is live.</p>',
    textMessage: 'Your listing is now live on CiaoNest.',
    ctaLabel: 'View active listings',
  },
  REFERRAL_INVITE: { referrerName: 'Sara Ahmed', signupUrl: 'https://ciaonest.com/register?ref=ABC' },
  ADMIN_NEW_LANDLORD: {
    fullName: 'Ali Khan',
    email: 'ali@example.com',
    businessName: 'Nest Hostels',
    city: 'Lahore',
    adminUrl: 'https://admin.ciaonest.com/landlords/pending',
  },
  SITE_INQUIRY_CONFIRMATION: { name: 'Ahmed Khan', type: 'CONTACT', subject: 'Question about listings' },
  ADMIN_SITE_INQUIRY: {
    name: 'Ahmed Khan',
    email: 'ahmed@example.com',
    type: 'CONTACT',
    subject: 'Question about listings',
    message: 'Hi, I would like to know more about verified listings near NUST.',
    adminUrl: 'https://admin.ciaonest.com/site-inquiries',
  },
  LANDLORD_LEDGER_DUE_REMINDER: {
    fullName: 'Ali Khan',
    amount: 5000,
    dueDate: '2026-07-10',
    ledgerUrl: 'https://landlord.ciaonest.com/ledger',
  },
};

const sections = Object.keys(EMAIL_TEMPLATES).map((type) => {
  const { subject, html } = renderEmail(type, samples[type]);
  return `
  <section style="margin:0 0 48px 0;">
    <h2 style="font:600 14px/1.4 Inter,system-ui,sans-serif;color:#717182;text-transform:uppercase;letter-spacing:.08em;margin:0 0 12px 0;padding:0 16px;">${type}</h2>
    <p style="font:400 13px/1.5 Inter,system-ui,sans-serif;color:#15314A;margin:0 0 16px 0;padding:0 16px;">Subject: ${subject}</p>
    <div style="border-top:1px solid #e4e4e7;">${html}</div>
  </section>`;
}).join('\n');

const doc = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>CiaoNest — All Email Templates Preview</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Jost:wght@600;700&display=swap" rel="stylesheet" />
</head>
<body style="margin:0;padding:24px 0;background:#e8e8ea;font-family:Inter,system-ui,sans-serif;">
  <div style="max-width:640px;margin:0 auto 32px;padding:0 16px;">
    <h1 style="font-size:20px;font-weight:700;color:#15314A;margin:0 0 8px 0;">All email templates</h1>
    <p style="font-size:14px;color:#717182;margin:0;">Generated from layout.js — ${Object.keys(EMAIL_TEMPLATES).length} templates</p>
  </div>
  ${sections}
</body>
</html>`;

const outPath = path.join(__dirname, '../src/emails/email-all-templates-preview.html');
fs.writeFileSync(outPath, doc, 'utf8');
console.log(`Wrote ${outPath}`);
