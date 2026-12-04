import 'server-only';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:5000/api/v1';
const REVALIDATE_SEC = Number(process.env.SEO_REVALIDATE_SEC ?? 3600);

/**
 * Fetch SEO row for a student Next.js route (public API).
 *
 * @param {string} pagePath — e.g. `/`, `/properties`, `/properties/[slug]`
 * @returns {Promise<object|null>}
 */
export async function fetchPageSeo(pagePath) {
  const normalized = pagePath.startsWith('/') ? pagePath : `/${pagePath}`;

  try {
    const url = new URL(`${API_BASE}/seo-pages/lookup`);
    url.searchParams.set('pagePath', normalized);

    const res = await fetch(url.toString(), {
      next: { revalidate: REVALIDATE_SEC },
    });

    if (!res.ok) return null;

    const body = await res.json();
    return body?.data ?? null;
  } catch {
    return null;
  }
}

export default fetchPageSeo;
