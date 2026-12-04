import AboutPageContent from "@/components/about/AboutPageContent";
import { StaticPageSeoShell, generateStaticPageMetadata } from "@/lib/seo/withPageSeo";

export async function generateMetadata() {
  return generateStaticPageMetadata("/about");
}

export default async function AboutPage() {
  return (
    <StaticPageSeoShell pagePath="/about">
      <AboutPageContent />
    </StaticPageSeoShell>
  );
}
