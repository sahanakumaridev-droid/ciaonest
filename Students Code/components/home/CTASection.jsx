"use client";

import { useRef, useMemo } from "react";
import { motion, useInView } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import { LANDLORD_REGISTER_URL } from "@/lib/company";

function particleSeed(i, salt) {
  return ((i * 9301 + salt * 49297) % 233280) / 233280;
}

function Particles() {
  const particles = useMemo(
    () =>
      Array.from({ length: 30 }, (_, i) => ({
        id: i,
        x: particleSeed(i, 1) * 100,
        y: particleSeed(i, 2) * 100,
        size: particleSeed(i, 3) * 4 + 1,
        duration: particleSeed(i, 4) * 15 + 10,
        delay: particleSeed(i, 5) * 10,
      })),
    []
  );

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {particles.map((p) => (
        <div
          key={p.id}
          className="absolute rounded-full bg-white/20"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: `${p.size}px`,
            height: `${p.size}px`,
            animation: `particle-float ${p.duration}s ${p.delay}s linear infinite`,
          }}
        />
      ))}
    </div>
  );
}

export default function CTASection() {
  const sectionRef = useRef(null);
  const isInView = useInView(sectionRef, { once: true, margin: "-100px" });

  return (
    <section
      ref={sectionRef}
      className="py-24 relative overflow-hidden"
      style={{
        background: "linear-gradient(135deg, #15314A 0%, #1E4A6E 50%, #15314A 100%)",
      }}
    >
      <Particles />

      {/* Floating orbs */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-10 left-10 w-72 h-72 bg-[#A51C30]/10 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-[#1E4A6E]/20 rounded-full blur-3xl animate-float-slow" />
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass text-white/80 text-sm font-medium mb-6">
            <Sparkles className="w-4 h-4 text-[#C93A4E]" />
            Join 5,000+ Students
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-tight">
            Ready to Find Your
            <br />
            <span className="gradient-text">Perfect Home?</span>
          </h2>

          <p className="mt-6 text-white/60 text-lg max-w-xl mx-auto">
            Join thousands of students who found their ideal accommodation through CiaoNest. It&apos;s free, trusted, and built just for you.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 sm:gap-4 w-full max-w-md sm:max-w-none mx-auto">
            <a
              href="/properties"
              className="btn-primary btn-primary-lg w-full sm:w-auto justify-center"
            >
              <span className="btn-shimmer" />
              <span className="relative z-10">Find My Home</span>
              <ArrowRight className="w-5 h-5 relative z-10" />
            </a>
            <a
              href={LANDLORD_REGISTER_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto px-8 py-4 text-white/80 font-medium text-base sm:text-lg border border-white/20 rounded-xl hover:bg-white/5 transition-all flex items-center justify-center gap-2"
            >
              List Your Property
              <ArrowRight className="w-5 h-5" />
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
