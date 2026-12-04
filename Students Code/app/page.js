import HomePageClient from "@/components/home/HomePageClient";
import PageSchemaScripts from "@/components/seo/PageSchemaScripts";
import { fetchPageSeo } from "@/lib/seo/fetchPageSeo";
import { buildPageMetadata } from "@/lib/seo/buildPageMetadata";

export async function generateMetadata() {
  const seo = await fetchPageSeo("/");
  return buildPageMetadata(seo);
}

export default async function HomePage() {
  const seo = await fetchPageSeo("/");

  return (
    <>
      <PageSchemaScripts
        structuredData={seo?.structuredData}
        breadcrumbJson={seo?.breadcrumbJson}
      />
      <HomePageClient />
    </>
  );
}
