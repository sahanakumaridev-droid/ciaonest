import BlogPageContent from "@/components/blogs/BlogPageContent";
import { StaticPageSeoShell } from "@/lib/seo/withPageSeo";
import { fetchPageSeo } from "@/lib/seo/fetchPageSeo";
import { buildPageMetadata } from "@/lib/seo/buildPageMetadata";

const BLOG_LISTING_FALLBACK = {
  metaTitle: "Blog | Student Housing Tips & Guides | CiaoNest",
  metaDescription:
    "Tips, guides, and news for students finding verified housing near campus across Pakistan.",
  metaKeywords: "CiaoNest blog, student housing tips, hostel guides, Pakistan",
  canonicalUrl: "/blog",
  ogType: "website",
  robotsIndex: true,
  robotsFollow: true,
};

export async function generateMetadata() {
  const seo = await fetchPageSeo("/blog");
  return buildPageMetadata(seo ?? BLOG_LISTING_FALLBACK);
}

export default async function BlogPage() {
  return (
    <StaticPageSeoShell pagePath="/blog">
      <BlogPageContent />
    </StaticPageSeoShell>
  );
}
