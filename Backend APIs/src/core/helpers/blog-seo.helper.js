'use strict';

const { plainTextFromHtml } = require('./rich-text.helper');
const { getStudentAppUrl } = require('./app-url.helper');

/**
 * @param {unknown} value
 * @param {number} maxLen
 */
function clip(value, maxLen) {
  const text = String(value ?? '').replace(/\s+/g, ' ').trim();
  if (!text) return null;
  if (text.length <= maxLen) return text;
  return `${text.slice(0, maxLen - 1).trim()}…`;
}

/**
 * @param {object} input
 * @returns {string|null}
 */
function buildExcerpt({ excerpt, content }) {
  if (excerpt?.trim()) return clip(excerpt, 500);
  const plain = plainTextFromHtml(content || '');
  return clip(plain, 500);
}

/**
 * @param {unknown} tags
 * @returns {string[]}
 */
function normalizeTags(tags) {
  if (!Array.isArray(tags)) return [];
  return tags.map((t) => String(t ?? '').trim()).filter(Boolean);
}

/**
 * Build SEO fields + BlogPosting JSON-LD from blog content.
 * Empty SEO inputs are filled; provided values are kept.
 *
 * @param {object} blog
 * @param {object} [overrides] — incoming SEO fields (null/'' means auto)
 */
function buildBlogSeoFields(blog, overrides = {}) {
  const title = String(blog.title ?? '').trim() || 'CiaoNest Blog';
  const slug = String(blog.slug ?? '').trim();
  const category = String(blog.category ?? '').trim();
  const tags = normalizeTags(blog.tags);
  const excerpt = buildExcerpt({
    excerpt: blog.excerpt,
    content: blog.content,
  });
  const status = blog.status ?? 'DRAFT';
  const isPublic = status === 'ACTIVE';
  const baseUrl = getStudentAppUrl();
  const pageUrl = slug ? `${baseUrl}/blog/${slug}` : `${baseUrl}/blog`;

  const empty = (v) => v === undefined || v === null || v === '';

  const metaTitle = empty(overrides.metaTitle)
    ? clip(category ? `${title} | ${category}` : title, 70)
    : clip(overrides.metaTitle, 70);

  const metaDescription = empty(overrides.metaDescription)
    ? clip(
      excerpt
        || `${title} — student housing tips and guides from CiaoNest Pakistan.`,
      160,
    )
    : clip(overrides.metaDescription, 160);

  const metaKeywords = empty(overrides.metaKeywords)
    ? [title, category, ...tags, 'CiaoNest', 'student housing', 'Pakistan']
      .filter(Boolean)
      .join(', ')
    : String(overrides.metaKeywords).trim();

  const ogTitle = empty(overrides.ogTitle) ? metaTitle : clip(overrides.ogTitle, 70);
  const ogDescription = empty(overrides.ogDescription)
    ? metaDescription
    : clip(overrides.ogDescription, 160);

  let structuredData = overrides.structuredData;
  if (empty(structuredData) || structuredData === null) {
    structuredData = {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: title,
      description: metaDescription,
      url: pageUrl,
      ...(blog.coverImageUrl ? { image: [blog.coverImageUrl] } : {}),
      datePublished: blog.publishedAt ?? blog.createdAt ?? undefined,
      dateModified: blog.updatedAt ?? blog.publishedAt ?? blog.createdAt ?? undefined,
      author: {
        '@type': 'Organization',
        name: 'CiaoNest Pakistan',
        url: baseUrl,
      },
      publisher: {
        '@type': 'Organization',
        name: 'CiaoNest Pakistan',
        url: baseUrl,
      },
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': pageUrl,
      },
      ...(category
        ? {
            articleSection: category,
          }
        : {}),
      ...(tags.length
        ? {
            keywords: tags.join(', '),
          }
        : {}),
    };
  }

  const robotsIndex = overrides.robotsIndex !== undefined
    ? Boolean(overrides.robotsIndex)
    : isPublic;
  const robotsFollow = overrides.robotsFollow !== undefined
    ? Boolean(overrides.robotsFollow)
    : isPublic;

  return {
    excerpt: excerpt ?? blog.excerpt ?? null,
    metaTitle,
    metaDescription,
    metaKeywords: metaKeywords || null,
    ogTitle,
    ogDescription,
    structuredData,
    robotsIndex,
    robotsFollow,
  };
}

module.exports = {
  buildBlogSeoFields,
  buildExcerpt,
  clip,
};
