"use client";

import Link from "next/link";
import { ArrowRight, Sparkles, Search, ShieldCheck, Home, LifeBuoy } from "lucide-react";
import { motion, useInView } from "framer-motion";
import { useRef } from "react";

const topics = [
  { icon: Search, label: "Find housing", href: "/how-it-works#find" },
  { icon: ShieldCheck, label: "Verification", href: "/how-it-works#verify" },
  { icon: Home, label: "List property", href: "/how-it-works#list" },
  { icon: LifeBuoy, label: "Support", href: "/how-it-works#complaints" },
];

export default function HowItWorksTeaser() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section ref={ref} className="py-14 sm:py-20 bg-[#F8F9FB] border-y border-[#15314A]/5">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5 }}
          className="text-center"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-[#15314A]/10 text-sm text-[#6B7280] mb-4">
            <Sparkles className="w-4 h-4 text-[#A51C30]" aria-hidden />
            Built for trust
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#15314A] font-heading text-balance">
            How verification, listings &amp; support work
          </h2>
          <p className="mt-3 text-[#6B7280] leading-relaxed text-base sm:text-lg max-w-2xl mx-auto">
            See how students find housing, how landlords get verified, and how we handle complaints — step by step.
          </p>

          <ul className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 text-left">
            {topics.map(({ icon: Icon, label, href }) => (
              <li key={label}>
                <Link
                  href={href}
                  className="flex h-full min-h-[88px] flex-col items-start gap-2 rounded-2xl border border-[#15314A]/10 bg-white p-4 shadow-sm hover:border-[#A51C30]/25 hover:shadow-md transition-all active:scale-[0.98]"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#A51C30]/10">
                    <Icon className="w-5 h-5 text-[#A51C30]" aria-hidden />
                  </span>
                  <span className="text-sm font-semibold text-[#15314A] leading-snug">{label}</span>
                </Link>
              </li>
            ))}
          </ul>

          <Link
            href="/how-it-works"
            className="mt-8 inline-flex w-full sm:w-auto items-center justify-center gap-2 btn-primary px-8 py-3.5 text-sm min-h-[48px]"
          >
            <span className="btn-shimmer" />
            <span className="relative z-10">Read the full guide</span>
            <ArrowRight className="w-4 h-4 relative z-10" aria-hidden />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}