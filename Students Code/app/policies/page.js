import PrivacyPageContent from "@/components/legal/PrivacyPageContent";
import { StaticPageSeoShell, generateStaticPageMetadata } from "@/lib/seo/withPageSeo";

export async function generateMetadata() {
  return generateStaticPageMetadata("/policies");
}

export default async function PoliciesPage() {
  return (
    <StaticPageSeoShell pagePath="/policies">
      <PrivacyPageContent />
    </StaticPageSeoShell>
  );
}
