import PropertyDetailContent from "@/components/properties/PropertyDetailContent";
import PageSchemaScripts from "@/components/seo/PageSchemaScripts";
import { fetchPropertySeo } from "@/lib/seo/fetchPropertySeo";
import { fetchPublicPropertyBySlug } from "@/lib/seo/fetchPublicProperty";
import { buildPageMetadata } from "@/lib/seo/buildPageMetadata";
import { applySeoTemplate } from "@/lib/seo/applySeoTemplate";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const [{ seo, fromTemplate }, property] = await Promise.all([
    fetchPropertySeo(slug),
    fetchPublicPropertyBySlug(slug),
  ]);

  const propertyTitle = property?.title ?? slug.replace(/-/g, " ");
  const templateVars = {
    slug,
    propertyTitle,
  };

  if (!seo) {
    return {
      title: `${propertyTitle} | Student Housing | CiaoNest`,
      description: `${propertyTitle} — verified student housing on CiaoNest. View rent, location, amenities, and contact the landlord.`,
      alternates: { canonical: `/properties/${slug}` },
    };
  }

  return buildPageMetadata(seo, {
    templateVars: fromTemplate ? templateVars : undefined,
  });
}

export default async function PropertySlugAliasPage({ params }) {
  const { slug } = await params;
  const [{ seo, fromTemplate }, property] = await Promise.all([
    fetchPropertySeo(slug),
    fetchPublicPropertyBySlug(slug),
  ]);

  let structuredData = seo?.structuredData;
  let breadcrumbJson = seo?.breadcrumbJson;

  if (fromTemplate && structuredData && property) {
    try {
      structuredData = JSON.parse(
        applySeoTemplate(JSON.stringify(structuredData), {
          slug,
          propertyTitle: property.title,
        }),
      );
    } catch {
      /* keep original */
    }
  }

  if (fromTemplate && breadcrumbJson && property) {
    try {
      breadcrumbJson = JSON.parse(
        applySeoTemplate(JSON.stringify(breadcrumbJson), {
          slug,
          propertyTitle: property.title,
        }),
      );
    } catch {
      /* keep original */
    }
  }

  return (
    <>
      <PageSchemaScripts
        structuredData={structuredData}
        breadcrumbJson={breadcrumbJson}
      />
      <PropertyDetailContent slug={slug} />
    </>
  );
}
