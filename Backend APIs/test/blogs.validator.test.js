'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const {
  validate,
  createBlogSchema,
  updateBlogSchema,
  idParamSchema,
  slugParamSchema,
} = require('../src/modules/blogs/blogs.validator');

describe('blogs.validator', () => {
  it('accepts a valid create payload', () => {
    const data = validate(createBlogSchema, {
      title: 'How to find student housing',
      excerpt: 'A practical guide for new students in Islamabad.',
      content: '<p>This article covers hostels, apartments, and shared rooms.</p>',
      category: 'Housing Tips',
      tags: ['housing', 'tips'],
      status: 'DRAFT',
      robotsIndex: false,
      robotsFollow: false,
    });

    assert.equal(data.title, 'How to find student housing');
    assert.equal(data.status, 'DRAFT');
    assert.equal(data.robotsIndex, false);
  });

  it('coerces FormData boolean strings correctly', () => {
    const data = validate(createBlogSchema, {
      title: 'Published post title',
      content: '<p>Enough characters for validation to pass here.</p>',
      robotsIndex: 'false',
      robotsFollow: 'true',
    });

    assert.equal(data.robotsIndex, false);
    assert.equal(data.robotsFollow, true);
  });

  it('turns empty optional strings into null', () => {
    const data = validate(createBlogSchema, {
      title: 'Published post title',
      content: '<p>Enough characters for validation to pass here.</p>',
      slug: '',
      category: '',
      metaTitle: '',
    });

    assert.equal(data.slug, null);
    assert.equal(data.category, null);
    assert.equal(data.metaTitle, null);
  });

  it('rejects content that is too short after stripping HTML', () => {
    assert.throws(
      () => validate(createBlogSchema, {
        title: 'Too thin',
        content: '<p>Hi</p>',
      }),
      (err) => err.name === 'ValidationError' || err.message === 'Validation failed',
    );
  });

  it('accepts partial updates', () => {
    const data = validate(updateBlogSchema, { status: 'ACTIVE' });
    assert.equal(data.status, 'ACTIVE');
  });

  it('coerces id params', () => {
    assert.deepEqual(validate(idParamSchema, { id: '42' }), { id: 42 });
  });

  it('validates slug params', () => {
    assert.deepEqual(validate(slugParamSchema, { slug: 'finding-a-hostel' }), {
      slug: 'finding-a-hostel',
    });
  });
});
