import { notFound } from "next/navigation";
import BlogDetailContent from "@/components/blogs/BlogDetailContent";
import PageSchemaScripts from "@/components/seo/PageSchemaScripts";
import { fetchPublicBlogBySlug } from "@/lib/seo/fetchPublicBlog";
import {
  buildBlogPostMetadata,
  buildBlogPostingSchema,
  buildBlogBreadcrumbSchema,
} from "@/lib/seo/buildBlogMetadata";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const blog = await fetchPublicBlogBySlug(slug);
  return buildBlogPostMetadata(blog);
}

export default async function BlogSlugPage({ params }) {
  const { slug } = await params;
  const blog = await fetchPublicBlogBySlug(slug);

  if (!blog) notFound();

  const structuredBlocks = [buildBlogPostingSchema(blog)];
  if (
    blog.structuredData
    && typeof blog.structuredData === 'object'
    && (blog.structuredData['@type'] === 'FAQPage' || blog.structuredData.mainEntity)
  ) {
    structuredBlocks.push(blog.structuredData);
  }

  return (
    <>
      <PageSchemaScripts
        structuredData={structuredBlocks}
        breadcrumbJson={buildBlogBreadcrumbSchema(blog)}
      />
      <BlogDetailContent slug={slug} initialBlog={blog} />
    </>
  );
}
