import { describe, it, expect } from 'vitest';
import { mapBlogRow, BLOG_CATEGORY_OPTIONS } from './blog.mapper.js';

describe('blog.mapper', () => {
  it('returns null for empty input', () => {
    expect(mapBlogRow(null)).toBeNull();
  });

  it('maps API row to admin table shape', () => {
    const mapped = mapBlogRow({
      id: 7,
      title: 'Finding a hostel',
      slug: 'finding-a-hostel',
      excerpt: 'Tips for students',
      content: '<p>Body</p>',
      coverImageUrl: 'https://example.com/cover.jpg',
      category: 'Housing Tips',
      tags: ['housing'],
      status: 'ACTIVE',
      isFeatured: true,
      publishedAt: '2026-07-01T00:00:00.000Z',
      viewCount: 3,
      metaTitle: 'Hostel tips',
      metaDescription: 'Guide',
      metaKeywords: 'hostel',
      ogTitle: '',
      ogDescription: '',
      robotsIndex: true,
      robotsFollow: true,
      createdAt: '2026-07-01T00:00:00.000Z',
      updatedAt: '2026-07-02T00:00:00.000Z',
    });

    expect(mapped.id).toBe(7);
    expect(mapped.slug).toBe('finding-a-hostel');
    expect(mapped.status).toBe('active');
    expect(mapped.statusRaw).toBe('ACTIVE');
    expect(mapped.isFeatured).toBe(true);
    expect(mapped.category).toBe('Housing Tips');
    expect(mapped.views).toBe(3);
    expect(mapped.tags).toEqual(['housing']);
    expect(mapped.metaTitle).toBe('Hostel tips');
  });

  it('defaults missing category and tags', () => {
    const mapped = mapBlogRow({
      id: 1,
      title: 'Draft',
      slug: 'draft',
      content: '<p>Body content</p>',
      status: 'DRAFT',
      createdAt: '2026-07-01T00:00:00.000Z',
      updatedAt: '2026-07-01T00:00:00.000Z',
    });

    expect(mapped.category).toBe('—');
    expect(mapped.tags).toEqual([]);
    expect(mapped.status).toBe('draft');
  });

  it('exposes category options for the form', () => {
    expect(BLOG_CATEGORY_OPTIONS).toContain('Housing Tips');
    expect(BLOG_CATEGORY_OPTIONS.length).toBeGreaterThan(0);
  });
});
