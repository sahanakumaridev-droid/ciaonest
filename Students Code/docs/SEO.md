# Student site SEO

SEO is managed in the **admin panel** (Student SEO) but applied **only** on the **student Next.js app** (`student/`).

- **Not** used on the admin Vite app
- **Not** used on the landlord app
- **Not** used on dashboard routes (`/dashboard/*`)

## How it works

1. Admins edit rows in **Admin → Student SEO** (`/seo-pages` API).
2. Each row is keyed by **page path** (e.g. `/`, `/properties`, `/properties/[slug]`).
3. The student app calls `GET /api/v1/seo-pages/lookup?pagePath=...` at build/SSR time.
4. `generateMetadata` and JSON-LD use that data.

## Env

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:5000/api/v1
NEXT_PUBLIC_SITE_URL=https://ciaonest.com
SEO_REVALIDATE_SEC=3600
```

- `NEXT_PUBLIC_SITE_URL` — public origin for `sitemap.xml`, `robots.txt`, and Open Graph URLs (no trailing slash). **Set this in production.** Fallback is `https://ciaonest.com`.
- Backend: `STUDENT_APP_URL` for canonical URLs in seed data (also used as a secondary fallback for the student site origin).

## Sitemap

[`app/sitemap.js`](../app/sitemap.js) emits static pages, active blog posts, and every active property at `/properties/{slug}` using `NEXT_PUBLIC_SITE_URL`.

## LLM discovery

Static [`public/llm.txt`](../public/llm.txt) and [`public/llms.txt`](../public/llms.txt) (same content) provide a curated Markdown map of public pages for AI agents, served at `/llm.txt` and `/llms.txt`.
