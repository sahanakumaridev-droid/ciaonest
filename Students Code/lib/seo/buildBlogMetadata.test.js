import { describe, it, expect } from 'vitest';
import {
  buildBlogPostMetadata,
  buildBlogPostingSchema,
  buildBlogBreadcrumbSchema,
} from './buildBlogMetadata.js';

describe('buildBlogMetadata', () => {
  const blog = {
    title: 'Finding a hostel near campus',
    slug: 'finding-a-hostel-near-campus',
    excerpt: 'A short guide for first-year students.',
    content: '<p>More content about hostels and apartments near universities.</p>',
    coverImageUrl: 'https://cdn.example.com/cover.jpg',
    metaTitle: 'Hostel guide',
    metaDescription: 'How to find a hostel',
    metaKeywords: 'hostel, tips',
    ogTitle: 'OG hostel',
    robotsIndex: true,
    robotsFollow: true,
    publishedAt: '2026-07-01T00:00:00.000Z',
    updatedAt: '2026-07-02T00:00:00.000Z',
    createdAt: '2026-07-01T00:00:00.000Z',
  };

  it('builds article metadata with canonical and OG type', () => {
    const meta = buildBlogPostMetadata(blog);
    expect(meta.title).toContain('Hostel guide');
    expect(meta.description).toBe('How to find a hostel');
    expect(meta.alternates.canonical).toBe('/blog/finding-a-hostel-near-campus');
    expect(meta.openGraph.type).toBe('article');
    expect(meta.openGraph.images?.[0]?.url).toBe(blog.coverImageUrl);
  });

  it('falls back when blog is missing', () => {
    const meta = buildBlogPostMetadata(null);
    expect(meta.title).toMatch(/Blog/i);
  });

  it('builds BlogPosting and breadcrumb schemas', () => {
    const posting = buildBlogPostingSchema(blog);
    expect(posting['@type']).toBe('BlogPosting');
    expect(posting.headline).toBe(blog.title);

    const crumbs = buildBlogBreadcrumbSchema(blog);
    expect(crumbs['@type']).toBe('BreadcrumbList');
    expect(crumbs.itemListElement).toHaveLength(3);
    expect(crumbs.itemListElement[2].name).toBe(blog.title);
  });
});
