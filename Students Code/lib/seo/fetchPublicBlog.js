import 'server-only';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:5000/api/v1';
const REVALIDATE_SEC = Number(process.env.BLOG_REVALIDATE_SEC ?? 60);

/**
 * @param {string} slug
 */
export async function fetchPublicBlogBySlug(slug) {
  try {
    const res = await fetch(
      `${API_BASE}/blogs/slug/${encodeURIComponent(slug)}`,
      { next: { revalidate: REVALIDATE_SEC } },
    );
    if (!res.ok) return null;
    const body = await res.json();
    return body?.data ?? null;
  } catch {
    return null;
  }
}

/**
 * @param {{ limit?: number }} [options]
 */
export async function fetchPublicBlogs(options = {}) {
  try {
    const url = new URL(`${API_BASE}/blogs`);
    url.searchParams.set('status', 'ACTIVE');
    url.searchParams.set('paginated', options.limit ? 'true' : 'false');
    if (options.limit) {
      url.searchParams.set('page', '1');
      url.searchParams.set('limit', String(options.limit));
    }

    const res = await fetch(url.toString(), {
      next: { revalidate: Number(process.env.BLOG_LIST_REVALIDATE_SEC ?? 3600) },
    });
    if (!res.ok) return [];
    const body = await res.json();
    if (Array.isArray(body?.data)) return body.data;
    return [];
  } catch {
    return [];
  }
}

export default fetchPublicBlogBySlug;
