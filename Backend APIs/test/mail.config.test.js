'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');

describe('mail config isMailConfigured', () => {
  const orig = { ...process.env };

  function restore() {
    process.env = { ...orig };
  }

  it('returns false for placeholder smtp.example.com host', () => {
    process.env.SMTP_HOST = 'smtp.example.com';
    process.env.MAIL_FROM = 'noreply@ciaonest.com';
    delete process.env.MAIL_ENABLED;
    delete require.cache[require.resolve('../src/config/mail')];
    const { isMailConfigured } = require('../src/config/mail');
    assert.equal(isMailConfigured(), false);
    restore();
  });

  it('returns true for real SMTP host', () => {
    process.env.SMTP_HOST = 'smtp.gmail.com';
    process.env.MAIL_FROM = 'noreply@ciaonest.com';
    delete process.env.MAIL_ENABLED;
    delete require.cache[require.resolve('../src/config/mail')];
    const { isMailConfigured } = require('../src/config/mail');
    assert.equal(isMailConfigured(), true);
    restore();
  });

  it('MAIL_ENABLED=true overrides placeholder host', () => {
    process.env.SMTP_HOST = 'smtp.example.com';
    process.env.MAIL_FROM = 'noreply@ciaonest.com';
    process.env.MAIL_ENABLED = 'true';
    delete require.cache[require.resolve('../src/config/mail')];
    const { isMailConfigured } = require('../src/config/mail');
    assert.equal(isMailConfigured(), true);
    restore();
  });
});
