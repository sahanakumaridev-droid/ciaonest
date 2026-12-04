import { plainTextFromHtml } from '../html/richText.js';
import { getSiteUrl } from './siteUrl.js';

const SITE_URL = getSiteUrl();

/**
 * @param {object|null} blog
 */
export function buildBlogPostMetadata(blog) {
  if (!blog) {
    return {
      title: 'Blog | CiaoNest',
      description: 'Student housing tips, guides, and news from CiaoNest Pakistan.',
    };
  }

  const rawTitle = blog.metaTitle || blog.title;
  const title = /\|?\s*CiaoNest\s*$/i.test(rawTitle)
    ? rawTitle
    : `${rawTitle} | CiaoNest`;
  const description =
    blog.metaDescription
    || blog.ogDescription
    || blog.excerpt
    || plainTextFromHtml(blog.content).slice(0, 160)
    || 'Student housing tips and guides from CiaoNest.';
  const keywords = blog.metaKeywords
    ? blog.metaKeywords.split(',').map((k) => k.trim()).filter(Boolean)
    : undefined;
  const image = blog.coverImageUrl || undefined;
  const canonical = `/blog/${blog.slug}`;
  const ogTitle = blog.ogTitle || rawTitle;
  const ogDescription = blog.ogDescription || description;

  const robotsParts = [];
  if (blog.robotsIndex === false) robotsParts.push('noindex');
  else robotsParts.push('index');
  if (blog.robotsFollow === false) robotsParts.push('nofollow');
  else robotsParts.push('follow');

  return {
    title,
    description,
    keywords,
    alternates: { canonical },
    robots: robotsParts.join(', '),
    openGraph: {
      title: ogTitle,
      description: ogDescription,
      type: 'article',
      url: `${SITE_URL}${canonical}`,
      images: image ? [{ url: image, width: 1200, height: 630, alt: blog.title }] : undefined,
      publishedTime: blog.publishedAt ?? undefined,
      modifiedTime: blog.updatedAt ?? undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title: ogTitle,
      description: ogDescription,
      images: image ? [image] : undefined,
    },
  };
}

/**
 * @param {object} blog
 */
export function buildBlogPostingSchema(blog) {
  if (
    blog?.structuredData
    && typeof blog.structuredData === 'object'
    && blog.structuredData['@type'] === 'BlogPosting'
  ) {
    return blog.structuredData;
  }

  const url = `${SITE_URL}/blog/${blog.slug}`;
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: blog.title,
    description: blog.metaDescription || blog.excerpt || undefined,
    image: blog.coverImageUrl ? [blog.coverImageUrl] : undefined,
    datePublished: blog.publishedAt ?? blog.createdAt,
    dateModified: blog.updatedAt ?? blog.publishedAt ?? blog.createdAt,
    author: {
      '@type': 'Organization',
      name: 'CiaoNest Pakistan',
      url: SITE_URL,
    },
    publisher: {
      '@type': 'Organization',
      name: 'CiaoNest Pakistan',
      url: SITE_URL,
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': url,
    },
    url,
  };
}

/**
 * @param {object} blog
 */
export function buildBlogBreadcrumbSchema(blog) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: SITE_URL,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Blog',
        item: `${SITE_URL}/blog`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: blog.title,
        item: `${SITE_URL}/blog/${blog.slug}`,
      },
    ],
  };
}

export function getStudentSiteUrl() {
  return getSiteUrl();
}

export default buildBlogPostMetadata;
