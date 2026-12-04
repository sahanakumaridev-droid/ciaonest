import { describe, it, expect } from 'vitest';
import {
  getSafeRedirectPath,
  buildLoginRedirectUrl,
  buildAuthPageUrl,
  getRedirectParam,
} from './redirect.js';

describe('getSafeRedirectPath', () => {
  it('returns fallback for empty or external paths', () => {
    expect(getSafeRedirectPath(null)).toBe('/dashboard');
    expect(getSafeRedirectPath('')).toBe('/dashboard');
    expect(getSafeRedirectPath('//evil.com')).toBe('/dashboard');
    expect(getSafeRedirectPath('https://evil.com')).toBe('/dashboard');
  });

  it('allows dashboard and properties paths', () => {
    expect(getSafeRedirectPath('/dashboard')).toBe('/dashboard');
    expect(getSafeRedirectPath('/dashboard/messages')).toBe('/dashboard/messages');
    expect(getSafeRedirectPath('/properties')).toBe('/properties');
    expect(getSafeRedirectPath('/properties/foo-slug')).toBe('/properties/foo-slug');
    expect(getSafeRedirectPath('/')).toBe('/');
    expect(getSafeRedirectPath('/contact')).toBe('/contact');
  });

  it('blocks auth pages as redirect targets', () => {
    expect(getSafeRedirectPath('/login')).toBe('/dashboard');
    expect(getSafeRedirectPath('/signup')).toBe('/dashboard');
    expect(getSafeRedirectPath('/login?redirect_url=%2F')).toBe('/dashboard');
  });
});

describe('buildLoginRedirectUrl', () => {
  it('encodes redirect_url query', () => {
    expect(buildLoginRedirectUrl('/dashboard/messages')).toBe(
      '/login?redirect_url=%2Fdashboard%2Fmessages',
    );
  });
});

describe('buildAuthPageUrl', () => {
  it('builds signup url with redirect', () => {
    expect(buildAuthPageUrl('signup', '/properties/foo')).toBe(
      '/signup?redirect_url=%2Fproperties%2Ffoo',
    );
  });
});

describe('getRedirectParam', () => {
  it('prefers redirect_url over redirect', () => {
    const params = new URLSearchParams('redirect=%2Fold&redirect_url=%2Fnew');
    expect(getRedirectParam(params)).toBe('/new');
  });

  it('falls back to redirect', () => {
    const params = new URLSearchParams('redirect=%2Fproperties');
    expect(getRedirectParam(params)).toBe('/properties');
  });
});
