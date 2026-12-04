"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";

/**
 * @param {{
 *   badge?: string,
 *   title: string,
 *   titleAccent?: string,
 *   subtitle?: import('react').ReactNode,
 *   centered?: boolean,
 *   compact?: boolean,
 *   wide?: boolean,
 *   topBar?: import('react').ReactNode,
 *   footer?: import('react').ReactNode,
 * }} props
 */
export default function PageHero({
  badge,
  title,
  titleAccent,
  subtitle,
  centered = true,
  compact = false,
  wide = false,
  topBar,
  footer,
}) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-40px" });

  const contentMax = centered
    ? "max-w-3xl mx-auto"
    : wide
      ? "max-w-6xl"
      : "max-w-2xl";

  return (
    <section
      ref={ref}
      className={`relative overflow-hidden bg-[#0A1628] pt-24 sm:pt-28 ${
        compact ? "pb-20 sm:pb-24" : "pb-14 sm:pb-16"
      }`}
    >
      <div className="absolute inset-0 bg-gradient-to-b from-[#0A1628]/40 via-transparent to-[#0A1628]" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#A51C30]/12 via-transparent to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-l from-[#15314A]/25 via-transparent to-transparent" />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 70% 55% at 50% 40%, rgba(165,28,48,0.14) 0%, transparent 70%)",
        }}
      />

      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-20 -left-20 w-[400px] h-[400px] bg-[#A51C30]/10 rounded-full blur-[100px] animate-float-slow" />
        <div className="absolute -bottom-24 -right-24 w-[480px] h-[480px] bg-[#15314A]/20 rounded-full blur-[120px] animate-float" />
      </div>

      <div className="h-1 bg-gradient-to-r from-transparent via-[#A51C30] to-transparent absolute top-0 left-0 right-0 z-10" />

      <div
        className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 ${
          centered ? "text-center" : "text-left"
        }`}
      >
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className={contentMax}
        >
          {topBar ? (
            <div className={`mb-6 sm:mb-8 ${centered ? "flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4" : "flex items-center justify-between gap-4"}`}>
              {topBar}
            </div>
          ) : null}

          {badge && (
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass text-white/80 text-xs sm:text-sm font-semibold uppercase tracking-wider mb-5">
              {badge}
            </div>
          )}

          <h1 className="text-2xl sm:text-4xl lg:text-5xl font-bold text-white leading-tight break-words">
            {titleAccent ? (
              <>
                {title}{" "}
                <span className="gradient-text">{titleAccent}</span>
              </>
            ) : (
              title
            )}
          </h1>

          {subtitle ? (
            <div className="mt-4 sm:mt-5 text-white/60 text-base sm:text-lg leading-relaxed">
              {subtitle}
            </div>
          ) : null}

          {footer ? <div className="mt-6 sm:mt-8">{footer}</div> : null}
        </motion.div>
      </div>
    </section>
  );
}
