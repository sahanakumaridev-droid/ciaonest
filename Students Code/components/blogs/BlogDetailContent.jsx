"use client";

import Link from "next/link";
import { ArrowLeft, Calendar, Tag } from "lucide-react";
import SiteLayout from "@/components/layout/SiteLayout";
import RichTextContent from "@/components/properties/RichTextContent";
import BlogCard from "@/components/blogs/BlogCard";
import {
  BlogDetailHeroSkeleton,
  BlogDetailBodySkeleton,
  BlogRelatedSkeleton,
} from "@/components/blogs/BlogSkeletons";
import { useBlogBySlug, useBlogsList } from "@/hooks/queries/useBlogs";

/**
 * @param {{ slug: string, initialBlog?: object|null }} props
 */
export default function BlogDetailContent({ slug, initialBlog = null }) {
  const { data: blog, isLoading, isError } = useBlogBySlug(slug, {
    initialData: initialBlog,
  });
  const { posts, isLoading: relatedLoading } = useBlogsList();

  const related = (posts ?? [])
    .filter((p) => p.slug !== slug)
    .filter((p) => !blog?.category || p.category === blog.category)
    .slice(0, 3);

  const dateLabel = blog?.publishedAt
    ? new Date(blog.publishedAt).toLocaleDateString("en-PK", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : null;

  const showDetailSkeleton = isLoading && !blog;

  return (
    <SiteLayout>
      <div className="bg-[#0A1628] pt-24 sm:pt-28 pb-10 sm:pb-12">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <Link
            href="/blog"
            className="mb-6 inline-flex items-center gap-1.5 text-xs font-semibold text-white/60 hover:text-white transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to blog
          </Link>

          {showDetailSkeleton ? <BlogDetailHeroSkeleton /> : null}

          {isError && !blog ? (
            <p className="text-sm font-semibold text-[#F87171]">Article not found.</p>
          ) : null}

          {blog ? (
            <>
              <div className="mb-4 flex flex-wrap items-center gap-3 text-xs font-semibold text-white/55">
                {blog.category ? (
                  <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-white/80">
                    {blog.category}
                  </span>
                ) : null}
                {dateLabel ? (
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5" />
                    {dateLabel}
                  </span>
                ) : null}
              </div>
              <h1 className="font-[family-name:var(--font-jost)] text-3xl sm:text-4xl font-bold leading-tight text-white">
                {blog.title}
              </h1>
              {blog.excerpt ? (
                <p className="mt-4 text-base sm:text-lg leading-relaxed text-white/65">
                  {blog.excerpt}
                </p>
              ) : null}
            </>
          ) : null}
        </div>
      </div>

      {showDetailSkeleton ? <BlogDetailBodySkeleton /> : null}

      {blog ? (
        <article className="bg-[#FAFAFA] py-10 sm:py-14">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-8">
            {blog.coverImageUrl ? (
              <section aria-label="Article cover">
                <div className="overflow-hidden rounded-2xl border border-[#15314A]/10 bg-white shadow-sm">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={blog.coverImageUrl}
                    alt={blog.title}
                    className="aspect-[21/9] w-full object-cover sm:aspect-[2/1]"
                  />
                </div>
              </section>
            ) : null}

            <div className="rounded-2xl border border-[#15314A]/10 bg-white p-5 sm:p-8 shadow-sm">
              <RichTextContent
                content={blog.content}
                className="blog-article-body text-base text-[#374151] [&_a]:text-[#A51C30] [&_h1]:text-[#0A1628] [&_h2]:text-[#0A1628] [&_h3]:text-[#0A1628]"
              />

              {Array.isArray(blog.tags) && blog.tags.length > 0 ? (
                <div className="mt-8 flex flex-wrap items-center gap-2 border-t border-[#15314A]/10 pt-6">
                  <Tag className="h-3.5 w-3.5 text-[#6B7280]" />
                  {blog.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-[#15314A]/6 px-2.5 py-1 text-[11px] font-semibold text-[#15314A]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              ) : null}
            </div>
          </div>
        </article>
      ) : null}

      {blog && relatedLoading ? <BlogRelatedSkeleton /> : null}

      {blog && !relatedLoading && related.length > 0 ? (
        <section className="bg-white py-12 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="font-[family-name:var(--font-jost)] text-2xl font-bold text-[#0A1628] mb-6">
              Related articles
            </h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((post) => (
                <BlogCard key={post.id} post={post} />
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </SiteLayout>
  );
}
