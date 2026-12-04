import { applySeoTemplate } from './applySeoTemplate.js';

const DEFAULT_SITE = {
  title: 'CiaoNest Pakistan — Find Your Perfect Home Near Campus',
  description:
    "Pakistan's most trusted student accommodation platform. Discover verified hostels, apartments, and rooms near your university.",
};

/**
 * Build Next.js Metadata from API SEO row.
 *
 * @param {object|null} seo
 * @param {{ templateVars?: Record<string, string> }} [options]
 */
export function buildPageMetadata(seo, options = {}) {
  const vars = options.templateVars ?? {};

  if (!seo) {
    return {
      title: DEFAULT_SITE.title,
      description: DEFAULT_SITE.description,
    };
  }

  const title = applySeoTemplate(seo.metaTitle, vars);
  const description = applySeoTemplate(seo.metaDescription, vars);
  const keywords = seo.metaKeywords
    ? applySeoTemplate(seo.metaKeywords, vars).split(',').map((k) => k.trim()).filter(Boolean)
    : undefined;

  const robotsParts = [];
  if (seo.robotsIndex === false) robotsParts.push('noindex');
  else robotsParts.push('index');
  if (seo.robotsFollow === false) robotsParts.push('nofollow');
  else robotsParts.push('follow');
  if (seo.robotsNoArchive) robotsParts.push('noarchive');
  if (seo.robotsNoSnippet) robotsParts.push('nosnippet');

  const metadata = {
    title,
    description,
    keywords,
    alternates: seo.canonicalUrl
      ? { canonical: applySeoTemplate(seo.canonicalUrl, vars) }
      : undefined,
    robots: robotsParts.join(', '),
    openGraph: {
      title: applySeoTemplate(seo.ogTitle ?? seo.metaTitle, vars),
      description: applySeoTemplate(seo.ogDescription ?? seo.metaDescription, vars),
      type: seo.ogType ?? 'website',
      images: seo.ogImage ? [{ url: applySeoTemplate(seo.ogImage, vars) }] : undefined,
    },
    twitter: {
      card: seo.twitterCard ?? 'summary_large_image',
      title: applySeoTemplate(seo.twitterTitle ?? seo.ogTitle ?? seo.metaTitle, vars),
      description: applySeoTemplate(
        seo.twitterDescription ?? seo.ogDescription ?? seo.metaDescription,
        vars,
      ),
      images: seo.twitterImage
        ? [applySeoTemplate(seo.twitterImage, vars)]
        : seo.ogImage
          ? [applySeoTemplate(seo.ogImage, vars)]
          : undefined,
    },
  };

  return metadata;
}

export default buildPageMetadata;
