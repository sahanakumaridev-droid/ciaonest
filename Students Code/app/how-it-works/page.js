import HowItWorksPageContent from "@/components/how-it-works/HowItWorksPageContent";
import { StaticPageSeoShell, generateStaticPageMetadata } from "@/lib/seo/withPageSeo";

export async function generateMetadata() {
  return generateStaticPageMetadata("/how-it-works");
}

export default async function HowItWorksPage() {
  return (
    <StaticPageSeoShell pagePath="/how-it-works">
      <HowItWorksPageContent />
    </StaticPageSeoShell>
  );
}