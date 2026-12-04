import ContactPageContent from "@/components/contact/ContactSection";
import { StaticPageSeoShell, generateStaticPageMetadata } from "@/lib/seo/withPageSeo";

export async function generateMetadata() {
  return generateStaticPageMetadata("/contact");
}

export default async function ContactPage() {
  return (
    <StaticPageSeoShell pagePath="/contact">
      <ContactPageContent />
    </StaticPageSeoShell>
  );
}
