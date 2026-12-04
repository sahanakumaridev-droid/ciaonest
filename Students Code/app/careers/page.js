import CareersPageContent from "@/components/careers/CareersPageContent";
import { StaticPageSeoShell, generateStaticPageMetadata } from "@/lib/seo/withPageSeo";

export async function generateMetadata() {
  return generateStaticPageMetadata("/careers");
}

export default async function CareersPage() {
  return (
    <StaticPageSeoShell pagePath="/careers">
      <CareersPageContent />
    </StaticPageSeoShell>
  );
}
