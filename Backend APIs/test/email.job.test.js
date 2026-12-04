'use strict';

const { describe, it, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const { processEmailJob } = require('../src/jobs/email.processor');
const { resetTransporter } = require('../src/core/services/mail.service');
const { renderEmail } = require('../src/emails/templates');

describe('email templates', () => {
  it('renders PASSWORD_RESET with html and text', () => {
    const { subject, html, text } = renderEmail('PASSWORD_RESET', {
      resetUrl: 'http://localhost:5173/reset-password?token=abc',
      role: 'ADMIN',
    });
    assert.match(subject, /Reset your CiaoNest password/);
    assert.match(html, /Reset password/);
    assert.match(html, /CiaoNest/);
    assert.match(text, /abc/);
  });

  it('renders WELCOME_LANDLORD', () => {
    const { html } = renderEmail('WELCOME_LANDLORD', {
      fullName: 'Ali Khan',
      loginUrl: 'http://localhost:5174',
    });
    assert.match(html, /Ali Khan/);
    assert.match(html, /Landlord portal/);
    assert.match(html, /cid:ciaonest-logo@ciaonest/);
    assert.match(html, />Ciao</);
    assert.match(html, />Nest</);
  });

  it('all templates include branded logo shell and Inter font', () => {
    const { renderEmail, EMAIL_TEMPLATES } = require('../src/emails/templates');
    const samples = {
      PASSWORD_RESET: { resetUrl: 'http://x/reset?token=a', role: 'LANDLORD' },
      WELCOME_LANDLORD: { fullName: 'Ali', loginUrl: 'http://localhost:5174' },
      WELCOME_STUDENT: { fullName: 'Sara', loginUrl: 'http://localhost:3000' },
      LANDLORD_VERIFICATION_APPROVED: { fullName: 'Ali', dashboardUrl: 'http://localhost:5174' },
      LANDLORD_VERIFICATION_REJECTED: { fullName: 'Ali', reason: 'Blurry CNIC', profileUrl: 'http://localhost:5174/profile' },
      REFERRAL_INVITE: { referrerName: 'Sara', signupUrl: 'http://localhost:3000/register?ref=ABC' },
      ADMIN_NEW_LANDLORD: { fullName: 'Ali', email: 'a@b.com', businessName: 'Nest', city: 'Lahore', adminUrl: 'http://localhost:5173/landlords/pending' },
      SITE_INQUIRY_CONFIRMATION: { name: 'Bob', type: 'CONTACT', subject: 'Hello' },
      ADMIN_SITE_INQUIRY: { name: 'Bob', email: 'b@c.com', type: 'CONTACT', subject: 'Hi', message: 'Test msg', adminUrl: 'http://localhost:5173/site-inquiries' },
      LANDLORD_LISTING_STATUS_CHANGED: {
        fullName: 'Ali Khan',
        listingTitle: 'Room near LUMS',
        previousStatus: 'Pending approval',
        newStatus: 'Live',
        listingUrl: 'http://localhost:5174/listings/active',
        subject: 'Your listing is now live — Room near LUMS',
        emailTitle: 'Listing approved',
        messageHtml: '<p>Great news — your listing is live.</p>',
        textMessage: 'Your listing is now live on CiaoNest.',
        ctaLabel: 'View active listings',
      },
      LANDLORD_LEDGER_DUE_REMINDER: {
        fullName: 'Ali Khan',
        amount: 'PKR 5,000',
        dueDate: '2026-07-01',
        ledgerUrl: 'http://localhost:5174/ledger',
      },
    };
    for (const type of Object.keys(EMAIL_TEMPLATES)) {
      const result = renderEmail(type, samples[type]);
      assert.ok(result.subject, `${type} subject`);
      assert.match(result.html, /cid:ciaonest-logo@ciaonest/, `${type} logo icon`);
      assert.match(result.html, /Inter/, `${type} Inter font`);
      assert.match(result.html, /Jost/, `${type} Jost logo font`);
      assert.match(result.html, />Ciao</, `${type} logo Ciao`);
      assert.match(result.html, />Nest</, `${type} logo Nest`);
      assert.ok(result.text, `${type} text`);
    }
  });
});

describe('email.job processEmailJob', () => {
  beforeEach(() => {
    delete process.env.SMTP_HOST;
    resetTransporter();
  });

  afterEach(() => {
    resetTransporter();
  });

  it('handles PASSWORD_RESET emails (log fallback without SMTP)', async () => {
    const result = await processEmailJob({
      to: 'admin@ciaonest.com',
      type: 'PASSWORD_RESET',
      data: { resetUrl: 'http://localhost:5173/reset-password?token=x', role: 'ADMIN' },
    });
    assert.equal(result.sent, true);
    assert.equal(result.type, 'PASSWORD_RESET');
    assert.equal(result.channel, 'log');
  });

  it('returns sent false for unknown types', async () => {
    await assert.rejects(
      () => processEmailJob({ to: 'a@b.com', type: 'UNKNOWN', data: {} }),
      /Unknown email template type/,
    );
  });
});
