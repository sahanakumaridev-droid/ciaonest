'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { serializeBlog } = require('../src/core/utils/blog.serializer');

describe('serializeBlog', () => {
  it('returns null for empty input', () => {
    assert.equal(serializeBlog(null), null);
    assert.equal(serializeBlog(undefined), null);
  });

  it('normalizes tags and maps SEO fields', () => {
    const row = {
      id: 1,
      title: 'Finding a hostel',
      slug: 'finding-a-hostel',
      excerpt: 'Tips for students',
      content: '<p>Long form content here</p>',
      coverImageUrl: 'https://example.com/cover.jpg',
      category: 'Housing Tips',
      tags: ['housing', 'islamabad'],
      status: 'ACTIVE',
      isFeatured: true,
      publishedAt: new Date('2026-07-01T00:00:00.000Z'),
      viewCount: 12,
      metaTitle: 'Hostel tips',
      metaDescription: 'How to find a hostel',
      metaKeywords: 'hostel, tips',
      ogTitle: 'OG title',
      ogDescription: 'OG desc',
      structuredData: { '@type': 'BlogPosting' },
      robotsIndex: true,
      robotsFollow: true,
      createdById: 9,
      createdAt: new Date('2026-07-01T00:00:00.000Z'),
      updatedAt: new Date('2026-07-02T00:00:00.000Z'),
    };

    const out = serializeBlog(row);
    assert.equal(out.id, 1);
    assert.equal(out.slug, 'finding-a-hostel');
    assert.equal(out.isFeatured, true);
    assert.deepEqual(out.tags, ['housing', 'islamabad']);
    assert.equal(out.metaTitle, 'Hostel tips');
    assert.deepEqual(out.structuredData, { '@type': 'BlogPosting' });
    assert.equal(out.robotsIndex, true);
  });

  it('defaults missing tags to an empty array', () => {
    const out = serializeBlog({
      id: 2,
      title: 'Post',
      slug: 'post',
      content: '<p>Enough text</p>',
      tags: null,
      status: 'DRAFT',
      viewCount: 0,
      robotsIndex: false,
      robotsFollow: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    assert.deepEqual(out.tags, []);
    assert.equal(out.structuredData, null);
  });
});
