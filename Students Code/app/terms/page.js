import TermsPageContent from "@/components/legal/TermsPageContent";
import { StaticPageSeoShell, generateStaticPageMetadata } from "@/lib/seo/withPageSeo";

export async function generateMetadata() {
  return generateStaticPageMetadata("/terms");
}

export default async function TermsPage() {
  return (
    <StaticPageSeoShell pagePath="/terms">
      <TermsPageContent />
    </StaticPageSeoShell>
  );
}
