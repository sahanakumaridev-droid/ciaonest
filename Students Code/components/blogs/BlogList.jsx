"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import BlogCard from "@/components/blogs/BlogCard";
import { BlogListSkeleton } from "@/components/blogs/BlogSkeletons";
import { useBlogsList } from "@/hooks/queries/useBlogs";

export default function BlogList() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const listRef = useRef(null);
  const {
    posts,
    allPosts,
    featuredPosts,
    categoryStats,
    categories,
    search,
    setSearch,
    category,
    setCategory,
    isLoading,
    isError,
  } = useBlogsList();

  const urlCategory = searchParams.get("category") ?? "";

  useEffect(() => {
    if (urlCategory !== category) {
      setCategory(urlCategory);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- sync from URL only
  }, [urlCategory]);

  const selectCategory = (next) => {
    const value = next === category ? "" : next;
    setCategory(value);
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set("category", value);
    else params.delete("category");
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    listRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const showFeatured = !search.trim() && !category && featuredPosts.length > 0;

  if (isLoading) {
    return <BlogListSkeleton />;
  }

  if (isError) {
    return (
      <p className="py-16 text-center text-sm font-semibold text-[#A51C30]">
        Could not load blog posts. Please try again later.
      </p>
    );
  }

  return (
    <div className="space-y-14">
      {showFeatured ? (
        <section aria-labelledby="featured-blogs-heading">
          <div className="mb-6">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#A51C30]">
              Featured
            </p>
            <h2
              id="featured-blogs-heading"
              className="mt-1 font-[family-name:var(--font-jost)] text-2xl font-bold text-[#0A1628]"
            >
              Featured for you
            </h2>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredPosts.slice(0, 3).map((post) => (
              <BlogCard key={post.id} post={post} featured />
            ))}
          </div>
        </section>
      ) : null}

      {categoryStats.length > 0 ? (
        <section aria-labelledby="blog-categories-heading">
          <div className="mb-6">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#A51C30]">
              Browse
            </p>
            <h2
              id="blog-categories-heading"
              className="mt-1 font-[family-name:var(--font-jost)] text-2xl font-bold text-[#0A1628]"
            >
              Categories
            </h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {categoryStats.map((item) => {
              const active = category === item.name;
              return (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => selectCategory(item.name)}
                  className={`rounded-2xl border p-4 text-left transition-colors ${
                    active
                      ? "border-[#A51C30] bg-[#A51C30]/5"
                      : "border-[#15314A]/10 bg-white hover:border-[#15314A]/25"
                  }`}
                >
                  <p className="font-[family-name:var(--font-jost)] text-sm font-bold text-[#0A1628]">
                    {item.name}
                  </p>
                  <p className="mt-1 text-xs text-[#6B7280]">
                    {item.count} {item.count === 1 ? "article" : "articles"}
                  </p>
                </button>
              );
            })}
          </div>
        </section>
      ) : null}

      <section ref={listRef} aria-labelledby="all-blogs-heading" className="scroll-mt-28">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#A51C30]">
              Library
            </p>
            <h2
              id="all-blogs-heading"
              className="mt-1 font-[family-name:var(--font-jost)] text-2xl font-bold text-[#0A1628]"
            >
              {category ? category : "All articles"}
            </h2>
            {category ? (
              <button
                type="button"
                onClick={() => selectCategory("")}
                className="mt-1 text-xs font-semibold text-[#A51C30] hover:underline"
              >
                Clear category filter
              </button>
            ) : null}
          </div>
          <div className="relative w-full sm:max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search articles…"
              className="w-full rounded-xl border border-[#15314A]/15 bg-white py-2.5 pl-10 pr-3 text-sm text-[#0A1628] outline-none focus:border-[#A51C30]/40 focus:ring-2 focus:ring-[#A51C30]/15"
            />
          </div>
        </div>

        {categories.length > 0 ? (
          <div className="mb-6 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => selectCategory("")}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                !category
                  ? "bg-[#0A1628] text-white"
                  : "bg-white text-[#6B7280] border border-[#15314A]/12 hover:text-[#0A1628]"
              }`}
            >
              All
            </button>
            {categories.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => selectCategory(c)}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                  category === c
                    ? "bg-[#0A1628] text-white"
                    : "bg-white text-[#6B7280] border border-[#15314A]/12 hover:text-[#0A1628]"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        ) : null}

        {allPosts.length === 0 ? (
          <p className="py-12 text-center text-sm text-[#6B7280]">
            No articles yet. Check back soon.
          </p>
        ) : null}

        {allPosts.length > 0 && posts.length === 0 ? (
          <p className="py-12 text-center text-sm text-[#6B7280]">
            No articles match your filters.
          </p>
        ) : null}

        {posts.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <BlogCard key={post.id} post={post} />
            ))}
          </div>
        ) : null}
      </section>
    </div>
  );
}
