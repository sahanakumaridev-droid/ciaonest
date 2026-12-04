import { Suspense } from "react";
import PropertiesPageContent from "@/components/properties/PropertiesPageContent";
import { PropertiesPageSkeleton } from "@/components/properties/PropertiesSkeletons";
import PageSchemaScripts from "@/components/seo/PageSchemaScripts";
import { fetchPageSeo } from "@/lib/seo/fetchPageSeo";
import { buildPageMetadata } from "@/lib/seo/buildPageMetadata";

export async function generateMetadata() {
  const seo = await fetchPageSeo("/properties");
  return buildPageMetadata(seo);
}

export default async function PropertiesPage() {
  const seo = await fetchPageSeo("/properties");

  return (
    <>
      <PageSchemaScripts
        structuredData={seo?.structuredData}
        breadcrumbJson={seo?.breadcrumbJson}
      />
      <Suspense fallback={<PropertiesPageSkeleton />}>
        <PropertiesPageContent />
      </Suspense>
    </>
  );
}
