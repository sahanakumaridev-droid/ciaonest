"use client";

import { useRef, useState, useMemo } from "react";
import Image from "next/image";
import {
  motion,
  useInView,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  Gift,
  UserPlus,
  Share2,
  Wallet,
  ArrowRight,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import ApplyModal from "@/components/home/ApplyModal";

const REFERRAL_IMAGE = "/referral/referral-hero.png";

const steps = [
  {
    icon: UserPlus,
    title: "Apply to join",
    text: "Tell us who you are — student, hostel owner, or university staff.",
  },
  {
    icon: Share2,
    title: "Share your link",
    text: "Invite friends or peers looking for verified student housing.",
  },
  {
    icon: Wallet,
    title: "Earn together",
    text: "When they complete a booking, you both receive platform rewards.",
  },
];

const perks = [
  "Open to students & partners across Pakistan",
  "Credits applied after a successful booking",
  "No limit on how many friends you refer",
];

function particleSeed(i, salt) {
  return ((i * 9301 + salt * 49297) % 233280) / 233280;
}

function FloatingParticles({ count = 14 }) {
  const particles = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        left: `${8 + particleSeed(i, 1) * 84}%`,
        top: `${10 + particleSeed(i, 2) * 80}%`,
        size: 3 + particleSeed(i, 3) * 5,
        delay: particleSeed(i, 4) * 4,
        duration: 5 + particleSeed(i, 5) * 6,
      })),
    [count]
  );

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {particles.map((p) => (
        <motion.span
          key={p.id}
          className="absolute rounded-full bg-[#A51C30]/25"
          style={{
            left: p.left,
            top: p.top,
            width: p.size,
            height: p.size,
          }}
          animate={{
            y: [0, -18, 0],
            opacity: [0.2, 0.7, 0.2],
            scale: [1, 1.3, 1],
          }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}

function TiltCard({ children, className = "" }) {
  const ref = useRef(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [5, -5]), {
    stiffness: 280,
    damping: 28,
  });
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-5, 5]), {
    stiffness: 280,
    damping: 28,
  });

  const onMove = (e) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    x.set((e.clientX - rect.left) / rect.width - 0.5);
    y.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const onLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      style={{
        rotateX,
        rotateY,
        transformStyle: "preserve-3d",
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function ReferralVisual({ isInView }) {
  const panelRef = useRef(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const imgX = useSpring(useTransform(mx, [-0.5, 0.5], [12, -12]), {
    stiffness: 200,
    damping: 26,
  });
  const imgY = useSpring(useTransform(my, [-0.5, 0.5], [8, -8]), {
    stiffness: 200,
    damping: 26,
  });

  const onMove = (e) => {
    const el = panelRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    mx.set((e.clientX - rect.left) / rect.width - 0.5);
    my.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const onLeave = () => {
    mx.set(0);
    my.set(0);
  };

  return (
    <div
      ref={panelRef}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      className="relative min-h-[280px] sm:min-h-[360px] lg:min-h-full order-1 lg:order-2 overflow-hidden"
      style={{ perspective: 1000 }}
    >
      <FloatingParticles />

      {/* Depth layers */}
      <motion.div
        className="absolute inset-4 sm:inset-6 rounded-2xl bg-[#A51C30]/20 blur-2xl referral-orb-pulse"
        style={{ transform: "translateZ(-40px)" }}
      />
      <div className="absolute top-6 right-6 w-24 h-24 rounded-full border border-white/15 hidden sm:block animate-float" />
      <div className="absolute top-10 right-10 w-14 h-14 rounded-full bg-[#C93A4E]/40 blur-md referral-orb-pulse" />

      {/* Image frame — 3D lift */}
      <motion.div
        initial={{ opacity: 0, scale: 1.08 }}
        animate={isInView ? { opacity: 1, scale: 1 } : {}}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        style={{ x: imgX, y: imgY, transformStyle: "preserve-3d" }}
        className="absolute inset-0 referral-shine"
      >
        <Image
          src={REFERRAL_IMAGE}
          alt="Students earning rewards through CiaoNest referrals"
          fill
          className="object-cover object-center scale-105"
          sizes="(max-width: 1024px) 100vw, 50vw"
          priority
        />
      </motion.div>

      <div className="absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-l from-[#15314A]/90 via-[#15314A]/45 to-[#15314A]/10" />

      {/* Glowing accent line */}
      <motion.div
        initial={{ scaleX: 0 }}
        animate={isInView ? { scaleX: 1 } : {}}
        transition={{ delay: 0.4, duration: 0.8 }}
        className="absolute top-0 left-0 right-0 h-[3px] origin-left bg-gradient-to-r from-[#A51C30] via-[#C93A4E] to-transparent"
      />

      {/* Floating reward card — 3D float */}
      <motion.div
        initial={{ opacity: 0, y: 32, rotateX: 12 }}
        animate={
          isInView
            ? {
                opacity: 1,
                y: [0, -10, 0],
                rotateX: [8, 4, 8],
              }
            : {}
        }
        transition={{
          opacity: { delay: 0.35, duration: 0.5 },
          y: { delay: 0.5, duration: 4, repeat: Infinity, ease: "easeInOut" },
          rotateX: {
            delay: 0.5,
            duration: 4,
            repeat: Infinity,
            ease: "easeInOut",
          },
        }}
        style={{ transformStyle: "preserve-3d", transform: "translateZ(48px)" }}
        className="absolute bottom-6 left-6 right-6 sm:left-auto sm:right-8 sm:bottom-10 sm:w-[250px] rounded-2xl p-4 sm:p-5 bg-white/[0.97] backdrop-blur-xl border border-white/70 shadow-[0_20px_50px_rgba(0,0,0,0.35)]"
      >
        <motion.div
          animate={{ rotate: [0, 8, -8, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -top-3 -right-3 w-10 h-10 rounded-full bg-gradient-to-br from-[#A51C30] to-[#C93A4E] flex items-center justify-center shadow-lg"
        >
          <Gift className="w-4 h-4 text-white" />
        </motion.div>

        <div className="flex items-center gap-2 text-[#A51C30] mb-2">
          <Sparkles className="w-4 h-4" />
          <span className="text-xs font-bold uppercase tracking-wider">
            Referral reward
          </span>
        </div>
                <p className="text-2xl sm:text-3xl font-bold font-heading text-[#15314A] leading-none">
          Rewards
          <span className="block text-sm font-semibold text-[#6B7280] mt-1">
            for you & your friend
          </span>
        </p>
        <div className="mt-3 h-1.5 rounded-full bg-[#15314A]/10 overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={isInView ? { width: "78%" } : {}}
            transition={{ delay: 0.7, duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
            className="h-full rounded-full bg-gradient-to-r from-[#A51C30] to-[#C93A4E] relative"
          >
            <motion.div
              className="absolute inset-0 bg-white/30"
              animate={{ x: ["-100%", "200%"] }}
              transition={{ duration: 2.5, repeat: Infinity, ease: "linear" }}
            />
          </motion.div>
        </div>
        <p className="mt-2 text-[11px] text-[#9CA3AF]">
          Credited after verified booking
        </p>
      </motion.div>
    </div>
  );
}

export default function ReferralProgram() {
  const sectionRef = useRef(null);
  const isInView = useInView(sectionRef, { once: true, margin: "-80px" });
  const [applyOpen, setApplyOpen] = useState(false);
  const [hoveredStep, setHoveredStep] = useState(null);

  return (
    <section
      id="referral"
      ref={sectionRef}
      className="py-16 sm:py-24 relative overflow-hidden bg-[#F8FAFC]"
    >
      <div className="absolute inset-0 pointer-events-none">
        <motion.div
          animate={{ x: [0, 30, 0], y: [0, -20, 0] }}
          transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -top-24 -right-24 w-[420px] h-[420px] rounded-full bg-[#A51C30]/10 blur-3xl"
        />
        <motion.div
          animate={{ x: [0, -25, 0], y: [0, 25, 0] }}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -bottom-32 -left-24 w-[500px] h-[500px] rounded-full bg-[#15314A]/8 blur-3xl"
        />
        <div
          className="absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, #15314A12 1px, transparent 0)",
            backgroundSize: "28px 28px",
          }}
        />
      </div>

      <div
        className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10"
        style={{ perspective: 1400 }}
      >
        <TiltCard className="relative">
          <motion.div
            initial={{ opacity: 0, y: 40, rotateX: 8 }}
            animate={isInView ? { opacity: 1, y: 0, rotateX: 0 } : {}}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformStyle: "preserve-3d" }}
            className="relative rounded-[1.75rem] sm:rounded-[2rem] overflow-hidden shadow-[0_28px_90px_rgba(21,49,74,0.18)] border border-[#15314A]/10 bg-white"
          >
            <div className="grid lg:grid-cols-[1.05fr_0.95fr] min-h-[min(520px,auto)]">
              {/* Copy */}
              <div className="relative p-6 sm:p-10 lg:p-12 flex flex-col justify-center order-2 lg:order-1">
                <motion.div
                  className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#A51C30] via-[#C93A4E] to-[#15314A]"
                  initial={{ scaleX: 0 }}
                  animate={isInView ? { scaleX: 1 } : {}}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                />

                <motion.div
                  initial={{ opacity: 0, x: -20, scale: 0.9 }}
                  animate={isInView ? { opacity: 1, x: 0, scale: 1 } : {}}
                  transition={{ delay: 0.1, type: "spring", stiffness: 260, damping: 22 }}
                  className="inline-flex items-center gap-2 w-fit px-3.5 py-1.5 rounded-full bg-[#A51C30]/10 text-[#A51C30] text-xs font-semibold tracking-wide uppercase mb-5"
                >
                  <motion.span
                    animate={{ rotate: [0, -12, 12, 0] }}
                    transition={{ duration: 2.5, repeat: Infinity, repeatDelay: 3 }}
                  >
                    <Gift className="w-3.5 h-3.5" />
                  </motion.span>
                  Referral Program
                </motion.div>

                <motion.h2
                  initial={{ opacity: 0, y: 16 }}
                  animate={isInView ? { opacity: 1, y: 0 } : {}}
                  transition={{ delay: 0.15, duration: 0.55 }}
                  className="text-2xl sm:text-3xl lg:text-[2.15rem] font-bold text-[#15314A] leading-[1.2] tracking-tight"
                >
                  Refer a friend —{" "}
                  <span className="gradient-text inline-block">
                    you both get rewarded
                  </span>
                </motion.h2>

                <motion.p
                  initial={{ opacity: 0, y: 12 }}
                  animate={isInView ? { opacity: 1, y: 0 } : {}}
                  transition={{ delay: 0.22, duration: 0.5 }}
                  className="mt-4 text-[#5B6573] text-sm sm:text-base leading-relaxed max-w-lg"
                >
                  Turn your network into rewards. Share CiaoNest with anyone
                  searching for verified student housing. After they book
                  successfully, credits are added to both accounts.
                </motion.p>

                <ul className="mt-8 space-y-3">
                  {steps.map((step, i) => (
                    <motion.li
                      key={step.title}
                      initial={{ opacity: 0, x: -24 }}
                      animate={isInView ? { opacity: 1, x: 0 } : {}}
                      transition={{
                        delay: 0.2 + i * 0.1,
                        type: "spring",
                        stiffness: 300,
                        damping: 24,
                      }}
                      onHoverStart={() => setHoveredStep(i)}
                      onHoverEnd={() => setHoveredStep(null)}
                      className="flex gap-4 rounded-xl p-2 -mx-2 transition-colors duration-300 hover:bg-[#15314A]/[0.04]"
                    >
                      <motion.div
                        animate={{
                          scale: hoveredStep === i ? 1.08 : 1,
                          rotateY: hoveredStep === i ? 12 : 0,
                        }}
                        transition={{ type: "spring", stiffness: 400, damping: 20 }}
                        style={{ transformStyle: "preserve-3d" }}
                        className="shrink-0 w-11 h-11 rounded-xl bg-gradient-to-br from-[#15314A] to-[#1E4A6E] flex items-center justify-center shadow-lg shadow-[#15314A]/25"
                      >
                        <step.icon className="w-5 h-5 text-white" />
                      </motion.div>
                      <div className="min-w-0 pt-0.5">
                        <p className="text-sm font-semibold text-[#15314A]">
                          <span className="text-[#A51C30] mr-1.5">{i + 1}.</span>
                          {step.title}
                        </p>
                        <p className="mt-0.5 text-xs sm:text-sm text-[#6B7280] leading-relaxed">
                          {step.text}
                        </p>
                      </div>
                    </motion.li>
                  ))}
                </ul>

                <ul className="mt-7 space-y-2">
                  {perks.map((perk, i) => (
                    <motion.li
                      key={perk}
                      initial={{ opacity: 0, x: -10 }}
                      animate={isInView ? { opacity: 1, x: 0 } : {}}
                      transition={{ delay: 0.5 + i * 0.06 }}
                      className="flex items-start gap-2 text-xs sm:text-sm text-[#4B5563]"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#A51C30] shrink-0 mt-0.5" />
                      {perk}
                    </motion.li>
                  ))}
                </ul>

                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={isInView ? { opacity: 1, y: 0 } : {}}
                  transition={{ delay: 0.55, duration: 0.5 }}
                  className="mt-8 flex flex-col sm:flex-row sm:items-center gap-4"
                >
                  <motion.button
                    type="button"
                    onClick={() => setApplyOpen(true)}
                    whileHover={{ scale: 1.03, y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    className="btn-primary px-8 py-3.5 text-sm sm:text-base group relative overflow-hidden"
                  >
                    <span className="btn-shimmer" />
                    <span className="relative z-10">Apply Now</span>
                    <ArrowRight className="w-4 h-4 relative z-10 transition-transform group-hover:translate-x-1" />
                  </motion.button>
                  <p className="text-xs text-[#9CA3AF] sm:max-w-[200px] leading-relaxed">
                    We&apos;ll review your application and contact you with next
                    steps.
                  </p>
                </motion.div>
              </div>

              <ReferralVisual isInView={isInView} />
            </div>
          </motion.div>
        </TiltCard>
      </div>

      <ApplyModal
        isOpen={applyOpen}
        onClose={() => setApplyOpen(false)}
        programTitle="CiaoNest Referral Program"
        defaultUserType="student"
      />
    </section>
  );
}
