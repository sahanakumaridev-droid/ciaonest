"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { ShieldCheck, BadgeCheck, Sparkles, Star, AlertTriangle, MessageCircle } from "lucide-react";

const features = [
  {
    icon: ShieldCheck,
    title: "Verified housing",
    description:
      "Landlords pass CNIC and document review. Listings are checked before students see them — so you start from trusted inventory, not random Facebook posts.",
  },
  {
    icon: BadgeCheck,
    title: "Verified listings",
    description:
      "Photos, rent, and facilities are reviewed by our team. What you see is what the landlord submitted, not AI-invented amenities.",
  },
  {
    icon: Sparkles,
    title: "AI matching",
    description:
      "Describe a home in English or Roman Urdu. We convert it into real filters, then rank live CiaoNest listings — including close alternatives when nothing is exact.",
  },
  {
    icon: Star,
    title: "Property Reviews",
    description:
      "Real student reviews with detailed ratings on cleanliness, security, internet, and value help you decide wisely.",
  },
  {
    icon: AlertTriangle,
    title: "Complaint Resolution",
    description:
      "Dedicated dispute system ensures your voice is heard. Submit complaints with evidence and track resolution status.",
  },
  {
    icon: MessageCircle,
    title: "Easy Communication",
    description:
      "Chat, WhatsApp, or call landlords directly from the platform. No more chasing contacts through Facebook groups.",
  },
];

export default function WhyChoose() {
  const sectionRef = useRef(null);
  const isInView = useInView(sectionRef, { once: true, margin: "-100px" });

  return (
    <section
      id="why-trust"
      ref={sectionRef}
      className="py-20 bg-[#15314A] relative overflow-hidden scroll-mt-24"
    >
      {/* Floating Orbs */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-20 left-20 w-80 h-80 bg-[#A51C30]/8 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-20 right-20 w-96 h-96 bg-[#1E4A6E]/15 rounded-full blur-3xl animate-float-slow" />
        <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-[#C93A4E]/5 rounded-full blur-3xl animate-float" style={{ animationDelay: "6s" }} />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-10 sm:mb-12"
        >
          <h2 className="text-3xl sm:text-4xl font-bold text-white">
            Why Students Trust <span className="gradient-text">CiaoNest</span>
          </h2>
          <p className="mt-4 text-white/60 max-w-xl mx-auto">
            We&apos;re building Pakistan&apos;s most transparent and student-focused accommodation platform.
          </p>
        </motion.div>

        {/* Features Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4 max-w-6xl mx-auto">
          {features.map((feature, i) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 30 }}
                animate={isInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.5, delay: i * 0.08 }}
                className="tilt-card group"
              >
                <div className="glass rounded-xl sm:rounded-2xl p-4 sm:p-5 hover:bg-white/[0.12] transition-all duration-300 h-full flex flex-col items-center text-center">
                  <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-lg sm:rounded-xl bg-gradient-to-br from-[#A51C30] to-[#C93A4E] flex items-center justify-center mb-3 sm:mb-4 group-hover:scale-110 group-hover:rotate-6 group-hover:shadow-lg group-hover:shadow-[#A51C30]/30 transition-all duration-500 shrink-0">
                    <Icon className="w-5 h-5 sm:w-6 sm:h-6 text-white group-hover:scale-110 transition-transform duration-500" />
                  </div>
                  <h3 className="text-sm sm:text-base font-bold text-white mb-2 leading-snug">
                    {feature.title}
                  </h3>
                  <p className="text-white/60 text-xs sm:text-sm leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
