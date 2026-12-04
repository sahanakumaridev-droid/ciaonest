"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Search,
  ShieldCheck,
  Home,
  MessageSquareWarning,
  ArrowRight,
  BadgeCheck,
  ClipboardCheck,
  KeyRound,
} from "lucide-react";
import SiteLayout from "@/components/layout/SiteLayout";
import PageHero from "@/components/layout/PageHero";
import { LANDLORD_REGISTER_URL } from "@/lib/company";

const ease = [0.23, 1, 0.32, 1];

const processes = [
  {
    id: "find",
    icon: Search,
    title: "Finding your home",
    subtitle: "For students",
    steps: [
      "Search by university, city, budget, gender, and room type — or use AI Search in plain English / Roman Urdu.",
      "Compare listings on the map, read reviews, and save favourites when logged in.",
      "Message landlords on CiaoNest before you visit — keep a record of what was agreed.",
      "Visit the property, confirm rent, deposit, meals, and rules in writing, then move in with confidence.",
    ],
    cta: { label: "Browse listings", href: "/properties" },
  },
  {
    id: "verify",
    icon: ShieldCheck,
    title: "Landlord verification",
    subtitle: "Trust before listings go live",
    steps: [
      "Landlords register on the CiaoNest landlord portal and complete their profile.",
      "They upload CNIC (front & back) and property ownership proof for admin review.",
      "Our team checks identity and documents — verification usually takes 1–2 business days.",
      "Approved landlords earn the verified badge on published listings.",
    ],
    cta: { label: "List your property", href: LANDLORD_REGISTER_URL, external: true },
  },
  {
    id: "list",
    icon: Home,
    title: "Listing on CiaoNest",
    subtitle: "From draft to live",
    steps: [
      "Create a listing with structured fields or paste raw notes — AI can organize title, description, and facilities for you to edit.",
      "Add photos, optional videos, location on the map, rent, rooms, and amenities.",
      "Submit for admin review. Pending listings are hidden from students until approved.",
      "Once Active, students can search, view, and contact you. Update or archive listings anytime from your dashboard.",
    ],
    cta: { label: "Landlord sign up", href: LANDLORD_REGISTER_URL, external: true },
  },
  {
    id: "complaints",
    icon: MessageSquareWarning,
    title: "Complaints & support",
    subtitle: "When something goes wrong",
    steps: [
      "Report a misleading listing from the property page or contact support with screenshots and the listing link.",
      "For stay issues, use Help / Support on the website with your property reference and evidence.",
      "Our team reviews complaints, may hide listings during investigation, and guides next steps per platform policy.",
      "CiaoNest connects students and landlords — rental agreements remain between you and the property owner.",
    ],
    cta: { label: "Get support", href: "/support" },
  },
];

const highlights = [
  { icon: BadgeCheck, label: "Verified landlords & reviewed media" },
  { icon: ClipboardCheck, label: "Admin approval before publish" },
  { icon: KeyRound, label: "Transparent search — no invented listings" },
];

const jumpLinks = processes.map(({ id, title, icon: Icon }) => ({
  id,
  label: title.split(" ")[0],
  full: title,
  Icon,
}));

function ProcessCta({ block }) {
  const className =
    "mt-6 sm:mt-8 inline-flex w-full sm:w-auto items-center justify-center gap-2 min-h-[48px] rounded-xl bg-[#A51C30] px-6 py-3 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(165,28,48,0.25)] transition-colors hover:bg-[#C93A4E] active:scale-[0.98]";

  if (block.cta.external) {
    return (
      <a href={block.cta.href} target="_blank" rel="noopener noreferrer" className={className}>
        {block.cta.label}
        <ArrowRight className="w-4 h-4" aria-hidden />
      </a>
    );
  }

  return (
    <Link href={block.cta.href} className={className}>
      {block.cta.label}
      <ArrowRight className="w-4 h-4" aria-hidden />
    </Link>
  );
}

export default function HowItWorksPageContent() {
  return (
    <SiteLayout>
      <PageHero
        badge="How it works"
        title="How CiaoNest"
        titleAccent="keeps student housing trustworthy"
        subtitle="Verification, listings, complaints, and search — the full process for students and landlords."
        wide
      />

      <section className="pb-4 -mt-2 sm:-mt-4">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <ul className="flex flex-col sm:flex-row sm:flex-wrap sm:justify-center gap-2 sm:gap-3">
            {highlights.map(({ icon: Icon, label }) => (
              <li
                key={label}
                className="inline-flex items-center gap-2.5 rounded-2xl border border-[#15314A]/10 bg-white px-4 py-3 text-sm text-[#15314A] shadow-sm"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#A51C30]/10">
                  <Icon className="w-4 h-4 text-[#A51C30]" aria-hidden />
                </span>
                <span className="text-left leading-snug font-medium">{label}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="sticky top-16 z-20 border-y border-[#15314A]/8 bg-white/90 backdrop-blur-md lg:top-[4.5rem]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <p className="text-[11px] font-bold uppercase tracking-widest text-[#6B7280] mb-2 sm:sr-only">
            Jump to section
          </p>
          <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1 snap-x snap-mandatory scrollbar-none">
            {jumpLinks.map(({ id, label, full, Icon }) => (
              <a
                key={id}
                href={`#${id}`}
                className="snap-start shrink-0 inline-flex items-center gap-2 rounded-full border border-[#15314A]/12 bg-[#F8F9FB] px-4 py-2.5 text-sm font-semibold text-[#15314A] hover:border-[#A51C30]/30 hover:bg-white transition-colors min-h-[44px]"
              >
                <Icon className="w-4 h-4 text-[#A51C30]" aria-hidden />
                <span className="sm:hidden">{label}</span>
                <span className="hidden sm:inline">{full}</span>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="py-10 sm:py-16 bg-[#F8F9FB]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10">
          {processes.map((block, index) => {
            const Icon = block.icon;
            return (
              <motion.article
                key={block.id}
                id={block.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.5, delay: index * 0.05, ease }}
                className="scroll-mt-36 rounded-2xl sm:rounded-3xl border border-[#15314A]/10 bg-white overflow-hidden shadow-[0_8px_32px_rgba(21,49,74,0.06)]"
              >
                <div className="flex flex-col">
                  <div className="bg-gradient-to-br from-[#15314A] to-[#1E4A6E] p-6 sm:p-8 text-white">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-white/12 flex items-center justify-center shrink-0">
                        <Icon className="w-6 h-6 sm:w-7 sm:h-7" aria-hidden />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold uppercase tracking-wider text-white/70">
                          {block.subtitle}
                        </p>
                        <h2 className="mt-1 text-xl sm:text-2xl font-bold font-heading leading-tight">
                          {block.title}
                        </h2>
                      </div>
                    </div>
                  </div>
                  <div className="p-5 sm:p-8 lg:p-10">
                    <ol className="space-y-4 sm:space-y-5">
                      {block.steps.map((step, i) => (
                        <li key={step} className="flex gap-3 sm:gap-4">
                          <span className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-full bg-[#A51C30]/12 text-sm font-bold text-[#A51C30]">
                            {i + 1}
                          </span>
                          <p className="text-[15px] sm:text-base leading-relaxed text-[#374151] pt-0.5">
                            {step}
                          </p>
                        </li>
                      ))}
                    </ol>
                    <ProcessCta block={block} />
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </section>
    </SiteLayout>
  );
}