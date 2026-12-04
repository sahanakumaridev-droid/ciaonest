import 'server-only';

import { fetchPageSeo } from '@/lib/seo/fetchPageSeo';

/**
 * Prefer per-listing SEO (`/properties/{slug}`), then shared template.
 * @param {string} slug
 * @returns {Promise<{ seo: object|null, fromTemplate: boolean }>}
 */
export async function fetchPropertySeo(slug) {
  const concrete = await fetchPageSeo(`/properties/${slug}`);
  if (concrete) {
    return { seo: concrete, fromTemplate: false };
  }

  const template = await fetchPageSeo('/properties/[slug]');
  return { seo: template, fromTemplate: Boolean(template) };
}

export default fetchPropertySeo;
