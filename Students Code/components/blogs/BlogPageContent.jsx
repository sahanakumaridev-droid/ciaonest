"use client";

import { Suspense } from "react";
import SiteLayout from "@/components/layout/SiteLayout";
import PageHero from "@/components/layout/PageHero";
import PageSection from "@/components/layout/PageSection";
import BlogList from "@/components/blogs/BlogList";
import { BlogListSkeleton } from "@/components/blogs/BlogSkeletons";

export default function BlogPageContent() {
  return (
    <SiteLayout>
      <PageHero
        badge="Blog"
        title="Tips, guides &"
        titleAccent="student housing news"
        subtitle="Practical advice for finding verified housing near campus across Pakistan."
      />

      <PageSection bg="muted">
        <Suspense fallback={<BlogListSkeleton />}>
          <BlogList />
        </Suspense>
      </PageSection>
    </SiteLayout>
  );
}
