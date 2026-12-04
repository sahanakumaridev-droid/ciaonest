'use strict';

const { describe, it, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');

describe('google-oauth config', () => {
  const keys = [
    'GOOGLE_CLIENT_ID',
    'GOOGLE_CLIENT_SECRET',
    'GOOGLE_CALLBACK_URL',
    'GOOGLE_SUCCESS_REDIRECT_URL',
  ];
  const original = Object.fromEntries(keys.map((k) => [k, process.env[k]]));

  beforeEach(() => {
    keys.forEach((k) => {
      process.env[k] = '';
    });
    delete require.cache[require.resolve('../src/config/google-oauth')];
  });

  afterEach(() => {
    keys.forEach((k) => {
      if (original[k] === undefined) delete process.env[k];
      else process.env[k] = original[k];
    });
    delete require.cache[require.resolve('../src/config/google-oauth')];
  });

  it('reports not configured when client credentials are missing', () => {
    const { getGoogleOAuthConfig } = require('../src/config/google-oauth');
    const config = getGoogleOAuthConfig();
    assert.equal(config.isConfigured, false);
    assert.equal(config.clientId, '');
    assert.equal(config.clientSecret, '');
  });

  it('reports configured when required env vars are set', () => {
    process.env.GOOGLE_CLIENT_ID = 'client-id.apps.googleusercontent.com';
    process.env.GOOGLE_CLIENT_SECRET = 'secret';
    process.env.GOOGLE_CALLBACK_URL = 'http://localhost:5000/api/v1/auth/google/callback';
    delete require.cache[require.resolve('../src/config/google-oauth')];
    const { getGoogleOAuthConfig } = require('../src/config/google-oauth');
    const config = getGoogleOAuthConfig();
    assert.equal(config.isConfigured, true);
    assert.equal(config.callbackUrl, 'http://localhost:5000/api/v1/auth/google/callback');
  });
});
