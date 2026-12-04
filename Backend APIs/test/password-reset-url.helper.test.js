'use strict';

const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');

const originalEnv = { ...process.env };

describe('password-reset-url.helper', () => {
  before(() => {
    process.env.ADMIN_APP_URL = 'http://admin.test';
    process.env.LANDLORD_APP_URL = 'http://landlord.test';
    process.env.STUDENT_APP_URL = 'http://student.test';
  });

  after(() => {
    process.env = originalEnv;
  });

  it('builds admin reset URL', () => {
    // eslint-disable-next-line global-require
    const { buildPasswordResetUrl } = require('../src/core/helpers/password-reset-url.helper');
    const url = buildPasswordResetUrl('abc123', 'ADMIN', 'ADMIN');
    assert.equal(url, 'http://admin.test/reset-password?token=abc123');
  });

  it('builds landlord reset URL', () => {
    // eslint-disable-next-line global-require
    const { buildPasswordResetUrl } = require('../src/core/helpers/password-reset-url.helper');
    const url = buildPasswordResetUrl('tok', 'LANDLORD', 'LANDLORD');
    assert.equal(url, 'http://landlord.test/reset-password?token=tok');
  });

  it('defaults student URL for student role', () => {
    // eslint-disable-next-line global-require
    const { buildPasswordResetUrl } = require('../src/core/helpers/password-reset-url.helper');
    const url = buildPasswordResetUrl('tok', undefined, 'STUDENT');
    assert.equal(url, 'http://student.test/reset-password?token=tok');
  });
});
