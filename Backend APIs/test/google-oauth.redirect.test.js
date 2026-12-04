'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { getSafeOAuthRedirectPath } = require('../src/core/helpers/oauth-redirect.helper');

describe('getSafeOAuthRedirectPath', () => {
  it('allows in-app paths', () => {
    assert.equal(getSafeOAuthRedirectPath('/dashboard'), '/dashboard');
    assert.equal(getSafeOAuthRedirectPath('/properties?city=Lahore'), '/properties?city=Lahore');
  });

  it('blocks auth pages and external paths', () => {
    assert.equal(getSafeOAuthRedirectPath('/login'), '/dashboard');
    assert.equal(getSafeOAuthRedirectPath('//evil.com'), '/dashboard');
    assert.equal(getSafeOAuthRedirectPath('/auth/google/callback'), '/dashboard');
  });
});
