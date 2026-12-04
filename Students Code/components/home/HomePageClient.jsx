"use client";

import dynamic from "next/dynamic";
import SiteLayout from "@/components/layout/SiteLayout";

const HeroSection = dynamic(() => import("@/components/home/HeroSection"), {
  ssr: false,
});
const UniversityCategories = dynamic(
  () => import("@/components/home/UniversityCategories"),
  { ssr: false },
);
const SearchByCities = dynamic(
  () => import("@/components/home/SearchByCities"),
  { ssr: false },
);
const AIRecommended = dynamic(
  () => import("@/components/home/AIRecommended"),
  { ssr: false },
);
const PropertyListings = dynamic(
  () => import("@/components/home/PropertyListings"),
  { ssr: false },
);
const WhyChoose = dynamic(() => import("@/components/home/WhyChoose"), {
  ssr: false,
});
const HowItWorksTeaser = dynamic(
  () => import("@/components/home/HowItWorksTeaser"),
  { ssr: false },
);
const ReferralProgram = dynamic(
  () => import("@/components/home/ReferralProgram"),
  { ssr: false },
);
const Testimonials = dynamic(
  () => import("@/components/home/Testimonials"),
  { ssr: false },
);
const CTASection = dynamic(() => import("@/components/home/CTASection"), {
  ssr: false,
});

export default function HomePageClient() {
  return (
    <SiteLayout>
      <HeroSection />
      <UniversityCategories />
      <SearchByCities />
      <PropertyListings />
      <AIRecommended />
      <WhyChoose />
      <HowItWorksTeaser />
      <ReferralProgram />
      <Testimonials />
      <CTASection />
    </SiteLayout>
  );
}
