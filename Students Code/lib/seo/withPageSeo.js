import PageSchemaScripts from "@/components/seo/PageSchemaScripts";
import { fetchPageSeo } from "@/lib/seo/fetchPageSeo";
import { buildPageMetadata } from "@/lib/seo/buildPageMetadata";

/**
 * Shared helper for static marketing pages.
 *
 * @param {string} pagePath
 */
export async function generateStaticPageMetadata(pagePath) {
  const seo = await fetchPageSeo(pagePath);
  return buildPageMetadata(seo);
}

/**
 * @param {string} pagePath
 * @param {import('react').ReactNode} children
 */
export async function StaticPageSeoShell({ pagePath, children }) {
  const seo = await fetchPageSeo(pagePath);

  return (
    <>
      <PageSchemaScripts
        structuredData={seo?.structuredData}
        breadcrumbJson={seo?.breadcrumbJson}
      />
      {children}
    </>
  );
}
