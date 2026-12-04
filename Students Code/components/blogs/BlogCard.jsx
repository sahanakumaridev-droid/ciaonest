"use client";

import Link from "next/link";
import { ArrowRight, Calendar } from "lucide-react";

/**
 * @param {{ post: object, featured?: boolean }} props
 */
export default function BlogCard({ post, featured = false }) {
  const href = `/blog/${post.slug}`;
  const dateLabel = post.publishedAt
    ? new Date(post.publishedAt).toLocaleDateString("en-PK", {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : null;

  return (
    <article
      className={`group overflow-hidden rounded-2xl border border-[#15314A]/10 bg-white shadow-sm transition-shadow hover:shadow-md ${
        featured ? "sm:col-span-1" : ""
      }`}
    >
      <Link href={href} className="block focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A51C30]/40">
        <div className={`relative overflow-hidden bg-[#15314A]/5 ${featured ? "aspect-[16/10]" : "aspect-[16/9]"}`}>
          {post.coverImageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={post.coverImageUrl}
              alt={post.title}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#0A1628] to-[#15314A]">
              <span className="font-[family-name:var(--font-jost)] text-lg font-semibold text-white/70">
                CiaoNest
              </span>
            </div>
          )}
        </div>
        <div className="p-5 sm:p-6">
          <div className="mb-2 flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-wide text-[#6B7280]">
            {post.isFeatured ? (
              <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-amber-700">
                Featured
              </span>
            ) : null}
            {post.category ? (
              <span className="rounded-full bg-[#A51C30]/10 px-2.5 py-0.5 text-[#A51C30]">
                {post.category}
              </span>
            ) : null}
            {dateLabel ? (
              <span className="inline-flex items-center gap-1 normal-case tracking-normal">
                <Calendar className="h-3 w-3" />
                {dateLabel}
              </span>
            ) : null}
          </div>
          <h3 className="font-[family-name:var(--font-jost)] text-lg font-bold leading-snug text-[#0A1628] group-hover:text-[#A51C30] transition-colors line-clamp-2">
            {post.title}
          </h3>
          {post.excerpt ? (
            <p className="mt-2 text-sm leading-relaxed text-[#6B7280] line-clamp-3">
              {post.excerpt}
            </p>
          ) : null}
          <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#A51C30]">
            Read more
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </span>
        </div>
      </Link>
    </article>
  );
}
