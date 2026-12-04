"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { FileText, ArrowRight } from "lucide-react";
import SiteLayout from "@/components/layout/SiteLayout";
import PageHero from "@/components/layout/PageHero";
import PageSection from "@/components/layout/PageSection";

function LegalBody({ children }) {
  return (
    <div className="legal-document prose-legal max-w-none min-w-0 text-[#4B5563] text-sm sm:text-[15px] leading-relaxed break-words">
      {children}
    </div>
  );
}

export function LegalSection({ id, title, children }) {
  return (
    <section id={id} className="scroll-mt-28 pb-10 last:pb-0 border-b border-[#15314A]/8 last:border-0">
      <h2 className="text-lg sm:text-xl font-bold text-[#15314A] mb-4 flex items-center gap-2">
        <span className="w-1 h-6 rounded-full bg-[#A51C30] shrink-0" />
        {title}
      </h2>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

export default function LegalDocument({
  badge,
  title,
  titleAccent,
  subtitle,
  toc,
  children,
  crossLink,
}) {
  const [activeId, setActiveId] = useState(toc[0]?.id ?? "");

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: "-20% 0px -55% 0px", threshold: [0, 0.25, 0.5] }
    );

    toc.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [toc]);

  return (
    <SiteLayout>
      <PageHero
        badge={badge}
        title={title}
        titleAccent={titleAccent}
        subtitle={subtitle}
      />

      <PageSection bg="white">
        <div className="grid lg:grid-cols-[220px_1fr] gap-8 lg:gap-12 items-start">
          <aside className="lg:sticky lg:top-24 lg:self-start lg:z-20 w-full min-w-0">
            <div className="rounded-2xl border border-[#15314A]/10 bg-[#FAFBFC] p-4 sm:p-5 lg:max-h-[calc(100dvh-6.5rem)] lg:overflow-y-auto lg:overscroll-contain">
              <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#A51C30] mb-3 flex items-center gap-2">
                <FileText className="w-3.5 h-3.5" />
                On this page
              </p>
              <nav
                className="flex lg:flex-col gap-2 lg:gap-1 overflow-x-auto pb-1 -mx-1 px-1 lg:mx-0 lg:px-0 lg:pb-0 snap-x snap-mandatory lg:snap-none"
                aria-label="Table of contents"
              >
                {toc.map((item) => (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    onClick={() => setActiveId(item.id)}
                    className={`
                      shrink-0 snap-start lg:shrink px-3 py-2.5 lg:py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors min-h-[44px] lg:min-h-0 flex items-center
                      ${
                        activeId === item.id
                          ? "bg-[#A51C30] text-white"
                          : "text-[#4B5563] hover:bg-white hover:text-[#15314A]"
                      }
                    `}
                  >
                    <span className="whitespace-nowrap lg:whitespace-normal">{item.label}</span>
                  </a>
                ))}
              </nav>
              {crossLink && (
                <div className="mt-5 pt-5 border-t border-[#15314A]/10">
                  <p className="text-xs text-[#9CA3AF] mb-2">Related</p>
                  <Link
                    href={crossLink.href}
                    className="text-sm font-medium text-[#A51C30] hover:underline inline-flex items-center gap-1"
                  >
                    {crossLink.label}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              )}
            </div>
          </aside>

          <LegalBody>{children}</LegalBody>
        </div>
      </PageSection>

      <section
        className="py-14 sm:py-16 relative overflow-hidden border-t border-[#15314A]/8"
        style={{
          background:
            "linear-gradient(135deg, #15314A 0%, #1E4A6E 50%, #15314A 100%)",
        }}
      >
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <h2 className="text-xl sm:text-2xl font-bold text-white">
            Questions about this document?
          </h2>
          <p className="mt-2 text-white/60 text-sm max-w-md mx-auto">
            Visit our Help Center or send us a message — we&apos;re happy to clarify.
          </p>
          <div className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 w-full max-w-sm sm:max-w-none mx-auto">
            <Link href="/help" className="btn-primary px-6 py-3 text-sm w-full sm:w-auto justify-center">
              <span className="btn-shimmer" />
              <span className="relative z-10">Help Center</span>
            </Link>
            <Link
              href="/contact"
              className="w-full sm:w-auto px-6 py-3 text-sm font-medium text-white/80 border border-white/20 rounded-xl hover:bg-white/5 transition-colors inline-flex items-center justify-center gap-2"
            >
              Contact us
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
