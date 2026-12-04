"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Search,
  Rocket,
  User,
  Wallet,
  ShieldCheck,
  Gift,
  Building2,
  ArrowRight,
  MessageCircle,
  HelpCircle,
} from "lucide-react";
import SiteLayout from "@/components/layout/SiteLayout";
import PageHero from "@/components/layout/PageHero";
import PageSection from "@/components/layout/PageSection";
import { FaqAccordion } from "@/components/help/FaqAccordion";
import { faqCategories, faqData } from "@/components/help/helpFaqs";

const categoryIcons = {
  rocket: Rocket,
  search: Search,
  user: User,
  wallet: Wallet,
  shield: ShieldCheck,
  gift: Gift,
  building: Building2,
};

export default function HelpPageContent() {
  const [activeCategory, setActiveCategory] = useState("getting-started");
  const [query, setQuery] = useState("");

  const filteredFaqs = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return faqData[activeCategory] ?? [];
    }

    const results = [];
    for (const category of faqCategories) {
      const items = faqData[category.id] ?? [];
      for (const item of items) {
        if (
          item.question.toLowerCase().includes(q) ||
          item.answer.toLowerCase().includes(q)
        ) {
          results.push({ ...item, categoryId: category.id, categoryLabel: category.label });
        }
      }
    }
    return results;
  }, [query, activeCategory]);

  const showSearchResults = query.trim().length > 0;

  return (
    <SiteLayout>
      <PageHero
        badge="Help Center"
        title="How can we"
        titleAccent="help you?"
        subtitle="Browse common questions about searching, listings, accounts, and more."
      />

      <PageSection bg="white">
        <div className="max-w-3xl mx-auto mb-10">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#9CA3AF]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search FAQs… e.g. verified, payment, referral"
              className="w-full rounded-2xl border border-[#15314A]/12 bg-[#FAFBFC] pl-12 pr-4 py-4 text-sm text-[#15314A] placeholder:text-[#9CA3AF] outline-none focus:border-[#A51C30]/45 focus:ring-2 focus:ring-[#A51C30]/10 transition-all"
            />
          </div>
        </div>

        {showSearchResults ? (
          <div className="max-w-3xl mx-auto">
            <p className="text-sm text-[#6B7280] mb-4">
              {filteredFaqs.length} result{filteredFaqs.length !== 1 ? "s" : ""} for
              &ldquo;{query}&rdquo;
            </p>
            {filteredFaqs.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#15314A]/20 bg-[#FAFBFC] p-10 text-center">
                <HelpCircle className="w-10 h-10 text-[#9CA3AF] mx-auto mb-3" />
                <p className="text-sm text-[#6B7280]">
                  No FAQs matched your search. Try different keywords or{" "}
                  <Link href="/contact" className="text-[#A51C30] font-medium hover:underline">
                    contact us
                  </Link>
                  .
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredFaqs.map((item, index) => (
                  <div
                    key={`${item.categoryId}-${index}`}
                    className="rounded-xl border border-[#15314A]/10 bg-white p-4 sm:p-5"
                  >
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#A51C30] mb-2">
                      {item.categoryLabel}
                    </p>
                    <p className="text-sm font-semibold text-[#15314A]">{item.question}</p>
                    <p className="mt-2 text-sm text-[#6B7280] leading-relaxed">{item.answer}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="grid lg:grid-cols-[240px_1fr] gap-8 lg:gap-10 items-start">
            <nav
              className="flex lg:flex-col gap-2 overflow-x-auto pb-2 -mx-1 px-1 lg:mx-0 lg:px-0 lg:pb-0 lg:sticky lg:top-24 lg:self-start lg:z-20 lg:max-h-[calc(100dvh-6.5rem)] lg:overflow-y-auto lg:overscroll-contain snap-x snap-mandatory lg:snap-none"
              aria-label="FAQ categories"
            >
              {faqCategories.map((cat) => {
                const Icon = categoryIcons[cat.icon] ?? HelpCircle;
                const active = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setActiveCategory(cat.id)}
                    className={`
                      shrink-0 snap-start flex items-center gap-2.5 px-4 py-3 rounded-xl text-left text-sm font-medium transition-all duration-200 min-h-[44px]
                      ${
                        active
                          ? "bg-[#A51C30] text-white shadow-md shadow-[#A51C30]/20"
                          : "bg-[#FAFBFC] text-[#4B5563] border border-[#15314A]/10 hover:border-[#A51C30]/25 hover:text-[#15314A]"
                      }
                    `}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="whitespace-nowrap lg:whitespace-normal">{cat.label}</span>
                  </button>
                );
              })}
            </nav>

            <div>
              <motion.div
                key={activeCategory}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <h2 className="text-xl sm:text-2xl font-bold text-[#15314A] mb-1">
                  {faqCategories.find((c) => c.id === activeCategory)?.label}
                </h2>
                <p className="text-sm text-[#6B7280] mb-6">
                  Tap a question to expand the answer.
                </p>
                <FaqAccordion
                  items={faqData[activeCategory] ?? []}
                  categoryId={activeCategory}
                />
              </motion.div>
            </div>
          </div>
        )}
      </PageSection>

      <section
        className="py-16 sm:py-20 relative overflow-hidden"
        style={{
          background:
            "linear-gradient(135deg, #15314A 0%, #1E4A6E 50%, #15314A 100%)",
        }}
      >
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-10 left-10 w-72 h-72 bg-[#A51C30]/10 rounded-full blur-3xl animate-float" />
        </div>
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <MessageCircle className="w-10 h-10 text-[#C93A4E] mx-auto mb-4" />
          <h2 className="text-2xl sm:text-3xl font-bold text-white leading-tight">
            Still have <span className="gradient-text">questions?</span>
          </h2>
          <p className="mt-3 text-white/60 text-sm sm:text-base leading-relaxed max-w-lg mx-auto">
            Can&apos;t find what you need? Our team is happy to help with accounts,
            listings, complaints, and partnerships.
          </p>
          <Link href="/contact" className="btn-primary inline-flex w-full sm:w-auto justify-center mt-8 px-8 py-3.5">
            <span className="btn-shimmer" />
            <span className="relative z-10">Contact us</span>
            <ArrowRight className="w-4 h-4 relative z-10" />
          </Link>
        </div>
      </section>
    </SiteLayout>
  );
}
