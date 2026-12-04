"use client";

import SiteLayout from "@/components/layout/SiteLayout";
import PageHero from "@/components/layout/PageHero";
import PageSection from "@/components/layout/PageSection";
import CareersJobList from "@/components/careers/CareersJobList";

export default function CareersPageContent() {
  return (
    <SiteLayout>
      <PageHero
        badge="Careers"
        title="Join the"
        titleAccent="CiaoNest team"
        subtitle="Explore full-time, contract, internship, and part-time roles. Anyone can apply — students and non-students alike."
      />

      <PageSection bg="muted">
        <CareersJobList variant="public" />
      </PageSection>
    </SiteLayout>
  );
}
