"use client";

import SiteLayout from "@/components/layout/SiteLayout";
import PageHero from "@/components/layout/PageHero";
import PageSection from "@/components/layout/PageSection";

export default function InfoPageShell({
  title,
  titleAccent,
  subtitle,
  children,
  badge,
  sectionBg = "white",
}) {
  return (
    <SiteLayout>
      <PageHero
        badge={badge}
        title={title}
        titleAccent={titleAccent}
        subtitle={subtitle}
      />
      <PageSection bg={sectionBg}>
        <div className="rounded-2xl sm:rounded-3xl border border-[#15314A]/10 bg-white shadow-[0_8px_40px_rgba(21,49,74,0.08)] p-4 sm:p-8 lg:p-12 info-page-content">
          {children}
        </div>
      </PageSection>
    </SiteLayout>
  );
}
