import 'server-only';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:5000/api/v1';

/**
 * @param {string} slug
 */
export async function fetchPublicPropertyBySlug(slug) {
  try {
    const res = await fetch(
      `${API_BASE}/properties/slug/${encodeURIComponent(slug)}`,
      { next: { revalidate: 300 } },
    );
    if (!res.ok) return null;
    const body = await res.json();
    return body?.data ?? null;
  } catch {
    return null;
  }
}

export default fetchPublicPropertyBySlug;
