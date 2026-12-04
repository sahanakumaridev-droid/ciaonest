import 'server-only';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:5000/api/v1';
const REVALIDATE_SEC = Number(process.env.SEO_REVALIDATE_SEC ?? 3600);

/**
 * Active public property slugs for the sitemap.
 * @returns {Promise<{ slug: string, updatedAt: string|Date|null }[]>}
 */
export async function fetchPublicPropertySlugs() {
  try {
    const url = new URL(`${API_BASE}/properties`);
    url.searchParams.set('paginated', 'false');

    const res = await fetch(url.toString(), {
      next: { revalidate: REVALIDATE_SEC },
    });
    if (!res.ok) return [];

    const body = await res.json();
    const rows = Array.isArray(body?.data) ? body.data : [];

    return rows
      .filter((p) => typeof p?.slug === 'string' && p.slug.length > 0)
      .map((p) => ({
        slug: p.slug,
        updatedAt: p.updatedAt ?? null,
      }));
  } catch {
    return [];
  }
}

export default fetchPublicPropertySlugs;
