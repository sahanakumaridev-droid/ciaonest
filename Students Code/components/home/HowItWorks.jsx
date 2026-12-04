"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Search, GitCompare, MessageCircle, KeyRound } from "lucide-react";

const steps = [
  {
    number: "01",
    icon: Search,
    title: "Search",
    description: "Browse listings near your university with smart filters for budget, facilities, and room type.",
  },
  {
    number: "02",
    icon: GitCompare,
    title: "Compare",
    description: "Compare listings side by side, read reviews, and check AI match scores to find your best fit.",
  },
  {
    number: "03",
    icon: MessageCircle,
    title: "Contact",
    description: "Message landlords through secure in-app chat on CiaoNest — all communication stays on the platform.",
  },
  {
    number: "04",
    icon: KeyRound,
    title: "Move In",
    description: "Secure your accommodation with confidence and start your student journey hassle-free.",
  },
];

export default function HowItWorks() {
  const sectionRef = useRef(null);
  const isInView = useInView(sectionRef, { once: true, margin: "-100px" });

  return (
    <section id="how-it-works" ref={sectionRef} className="py-20 bg-white relative scroll-mt-24">
      {/* Subtle grid background */}
      <div className="absolute inset-0 opacity-[0.03]" style={{
        backgroundImage: `linear-gradient(#15314A 1px, transparent 1px), linear-gradient(90deg, #15314A 1px, transparent 1px)`,
        backgroundSize: "40px 40px",
      }} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl sm:text-4xl font-bold text-[#15314A]">
            How It <span className="gradient-text">Works</span>
          </h2>
          <p className="mt-4 text-[#6B7280] max-w-xl mx-auto">
            Finding your perfect student home is just four simple steps away.
          </p>
        </motion.div>

        {/* Steps */}
        <div className="relative">
          {/* Connecting Line (desktop) */}
          <div className="hidden lg:block absolute top-16 left-[12.5%] right-[12.5%] h-0.5 bg-gray-200">
            <motion.div
              initial={{ scaleX: 0 }}
              animate={isInView ? { scaleX: 1 } : {}}
              transition={{ duration: 1.5, delay: 0.3, ease: "easeInOut" }}
              className="h-full bg-gradient-to-r from-[#A51C30] to-[#C93A4E] origin-left"
            />
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((step, i) => {
              const Icon = step.icon;
              return (
                <motion.div
                  key={step.number}
                  initial={{ opacity: 0, y: 30 }}
                  animate={isInView ? { opacity: 1, y: 0 } : {}}
                  transition={{ duration: 0.5, delay: 0.2 + i * 0.15 }}
                  className="relative text-center group"
                >
                  {/* Step Number Circle */}
                  <div className="relative inline-flex mb-6">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#A51C30] to-[#C93A4E] flex items-center justify-center shadow-lg shadow-[#A51C30]/20 group-hover:shadow-[#A51C30]/40 transition-shadow">
                      <Icon className="w-7 h-7 text-white" />
                    </div>
                    <div className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-[#15314A] text-white text-xs font-bold flex items-center justify-center border-2 border-white">
                      {step.number}
                    </div>
                  </div>

                  <h3 className="text-xl font-bold text-[#15314A] mb-2">{step.title}</h3>
                  <p className="text-sm text-[#6B7280] leading-relaxed max-w-xs mx-auto">{step.description}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
