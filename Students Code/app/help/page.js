import HelpPageContent from "@/components/help/HelpPageContent";
import { StaticPageSeoShell, generateStaticPageMetadata } from "@/lib/seo/withPageSeo";

export async function generateMetadata() {
  return generateStaticPageMetadata("/help");
}

export default async function HelpPage() {
  return (
    <StaticPageSeoShell pagePath="/help">
      <HelpPageContent />
    </StaticPageSeoShell>
  );
}
