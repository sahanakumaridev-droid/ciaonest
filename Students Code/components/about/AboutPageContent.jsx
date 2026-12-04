"use client";

import Image from "next/image";
import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import {
  Target,
  Eye,
  Award,
  Globe2,
  Users,
  Building2,
  CheckCircle2,
} from "lucide-react";
import SiteLayout from "@/components/layout/SiteLayout";
import PageSection from "@/components/layout/PageSection";

const IMAGES = {
  hero: "/hero-image.png",
  referral: "/referral/referral-hero.png",
  missionHousing: "/about/mission-student-housing.jpg",
  founderPortrait: "/about/founder.jpeg",
  property2: "/properties/property2.png",
  property3: "/properties/property3.png",
  secpLogo: "/about/secp-logo.png",
};

const studentChallenges = [
  "Unverified accommodation listings",
  "Safety concerns",
  "Hidden costs",
  "Limited housing information",
  "Lack of transparency",
  "Time-consuming searches",
];

const achievements = [
  {
    icon: Award,
    text: "Selected as one of the winning ventures in the Aspire Leaders Program, an initiative associated with Harvard faculty and global leadership development, receiving startup funding and international recognition for its potential impact.",
  },
  {
    icon: Globe2,
    text: "Received mentorship and support from global experts, entrepreneurs, and business leaders through internationally recognized startup and leadership programs.",
  },
  {
    icon: Users,
    text: "Built a growing community of students and accommodation providers who believe in creating a better future for student housing in Pakistan.",
  },
];

function SectionHeader({ badge, title, titleAccent, subtitle, light = false, className = "" }) {
  return (
    <div className={`text-center max-w-3xl mx-auto mb-10 sm:mb-14 ${className}`}>
      {badge && (
        <p
          className={`text-[10px] font-bold uppercase tracking-[0.2em] mb-3 ${
            light ? "text-[#C93A4E]" : "text-[#A51C30]"
          }`}
        >
          {badge}
        </p>
      )}
      <h2
        className={`text-3xl sm:text-4xl lg:text-[2.75rem] font-bold leading-tight ${
          light ? "text-white" : "text-[#15314A]"
        }`}
      >
        {title}{" "}
        {titleAccent && <span className="gradient-text">{titleAccent}</span>}
      </h2>
      {subtitle && (
        <p
          className={`mt-4 text-sm sm:text-base lg:text-lg leading-relaxed ${
            light ? "text-white/60" : "text-[#6B7280]"
          }`}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}

function AboutHero() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-40px" });

  return (
    <section ref={ref} className="relative flex items-end overflow-hidden bg-[#0A1628]">
      <Image
        src={IMAGES.hero}
        alt=""
        fill
        priority
        className="object-cover object-center"
        sizes="100vw"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0A1628] via-[#0A1628]/75 to-[#0A1628]/35" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#A51C30]/20 via-transparent to-[#15314A]/30" />

      <div className="relative z-10 w-full pt-24 sm:pt-28 pb-12 sm:pb-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-4xl mx-auto"
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass text-white/80 text-xs sm:text-sm font-semibold uppercase tracking-wider mb-3">
              About CiaoNest
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-tight tracking-tight">
              Redefining Student Housing Through Trust, Technology, and AI
            </h1>
            <p className="mt-3 sm:mt-4 text-white/70 text-sm sm:text-base lg:text-lg leading-relaxed max-w-2xl mx-auto">
              At CiaoNest, we believe every student deserves access to safe, transparent, and
              affordable accommodation.
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

export default function AboutPageContent() {
  const founderRef = useRef(null);
  const founderInView = useInView(founderRef, { once: true, margin: "-80px" });

  return (
    <SiteLayout>
      <AboutHero />

      {/* Intro */}
      <PageSection bg="white" id="intro" className="pt-6 sm:pt-8">
        <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
          <div className="relative aspect-[4/3] rounded-2xl sm:rounded-3xl overflow-hidden border border-[#15314A]/10 shadow-[0_20px_60px_rgba(21,49,74,0.12)]">
            <Image
              src={IMAGES.referral}
              alt=""
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
            <div className="absolute inset-0 bg-gradient-to-tr from-[#15314A]/40 via-transparent to-transparent" />
          </div>
          <div>
            <div className="space-y-4 text-sm sm:text-base text-[#4B5563] leading-relaxed">
              <p>
                Finding student housing should be exciting, not stressful. Yet thousands of students
                spend weeks searching through unreliable listings, social media groups, and
                unverified contacts while facing uncertainty about safety, pricing, and trust.
              </p>
              <p>CiaoNest was founded to change that.</p>
              <p>
                We are building Pakistan&apos;s first AI-powered student housing platform, designed
                to simplify the way students discover, compare, and connect with accommodation
                providers. By combining intelligent technology, verified listings, and trust-driven
                features, we are creating a smarter housing experience for students across the
                country.
              </p>
              <p>
                Our platform helps students make informed housing decisions while enabling
                landlords and accommodation providers to connect with genuine student tenants more
                efficiently.
              </p>
            </div>
          </div>
        </div>
      </PageSection>

      {/* Mission & vision */}
      <PageSection bg="muted" id="mission-vision" className="relative">
        <div className="absolute top-0 right-0 w-80 h-80 bg-[#A51C30]/[0.04] rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-24 left-0 w-64 h-64 bg-[#15314A]/[0.04] rounded-full blur-3xl pointer-events-none" />

        <div className="grid lg:grid-cols-[1.05fr_0.95fr] gap-8 lg:gap-14 items-stretch">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="relative aspect-[4/5] sm:aspect-[5/6] lg:aspect-auto lg:min-h-[540px] rounded-2xl sm:rounded-3xl overflow-hidden border border-[#15314A]/10 shadow-[0_20px_60px_rgba(21,49,74,0.14)] order-2 lg:order-1 group"
          >
            <Image
              src={IMAGES.missionHousing}
              alt=""
              fill
              className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0A1628]/75 via-[#15314A]/15 to-transparent" />
          </motion.div>

          <div className="flex flex-col gap-5 sm:gap-6 order-1 lg:order-2">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="group flex-1 rounded-2xl sm:rounded-3xl border border-[#15314A]/10 bg-white p-6 sm:p-8 shadow-[0_12px_40px_rgba(21,49,74,0.08)] hover:shadow-[0_20px_50px_rgba(21,49,74,0.14)] hover:border-[#A51C30]/15 transition-all duration-300"
            >
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#A51C30] to-[#C93A4E] flex items-center justify-center mb-5 shadow-[0_8px_20px_rgba(165,28,48,0.25)] group-hover:scale-105 transition-transform duration-300">
                <Target className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-[#15314A]">Our Mission</h3>
              <p className="mt-3 sm:mt-4 text-sm sm:text-[0.9375rem] text-[#6B7280] leading-relaxed">
                Our mission is to make student housing more accessible, transparent, and
                trustworthy through innovative technology.
              </p>
              <p className="mt-3 sm:mt-4 text-sm sm:text-[0.9375rem] text-[#6B7280] leading-relaxed">
                We are committed to reducing the challenges students face when searching for
                accommodation by providing a platform that prioritizes safety, convenience,
                affordability, and confidence throughout the housing journey.
              </p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="group flex-1 rounded-2xl sm:rounded-3xl border border-[#15314A]/10 bg-white p-6 sm:p-8 shadow-[0_12px_40px_rgba(21,49,74,0.08)] hover:shadow-[0_20px_50px_rgba(21,49,74,0.14)] hover:border-[#15314A]/20 transition-all duration-300"
            >
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#15314A] to-[#1E4A6E] flex items-center justify-center mb-5 shadow-[0_8px_20px_rgba(21,49,74,0.2)] group-hover:scale-105 transition-transform duration-300">
                <Eye className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-[#15314A]">Our Vision</h3>
              <p className="mt-3 sm:mt-4 text-sm sm:text-[0.9375rem] text-[#6B7280] leading-relaxed">
                We envision a future where every student can find accommodation with the same
                confidence and simplicity as booking a flight or hotel online.
              </p>
              <p className="mt-3 sm:mt-4 text-sm sm:text-[0.9375rem] text-[#6B7280] leading-relaxed">
                Our goal is to become the most trusted student housing ecosystem across Pakistan
                and eventually expand into international student markets, connecting students,
                universities, and accommodation providers through one intelligent platform.
              </p>
            </motion.div>
          </div>
        </div>
      </PageSection>

      {/* Why we exist */}
      <PageSection bg="white" id="why-we-exist">
        <div className="grid lg:grid-cols-2 gap-10 lg:gap-14 items-center">
          <div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#15314A] leading-snug">
              Why We Exist
            </h2>
            <p className="mt-5 text-sm sm:text-base text-[#4B5563] leading-relaxed">
              Student accommodation remains one of the most overlooked challenges in higher
              education.
            </p>
            <p className="mt-4 text-sm sm:text-base text-[#4B5563] leading-relaxed">
              At the same time, landlords face difficulties finding reliable student tenants and
              managing housing inquiries effectively.
            </p>
            <p className="mt-4 text-sm sm:text-base text-[#4B5563] leading-relaxed">
              CiaoNest bridges this gap through technology, verification, and intelligent matching
              systems that help create a more trusted and efficient housing ecosystem.
            </p>
          </div>

          <div className="space-y-4">
            <div className="relative aspect-[16/10] rounded-2xl overflow-hidden border border-[#15314A]/10 shadow-md">
              <Image
                src={IMAGES.property2}
                alt=""
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
            </div>
            <div className="rounded-2xl border border-[#15314A]/8 bg-[#FAFBFC] p-6 sm:p-8">
              <h3 className="text-sm font-bold uppercase tracking-wider text-[#15314A] mb-4">
                Students often struggle with:
              </h3>
              <ul className="grid sm:grid-cols-2 gap-3">
                {studentChallenges.map((challenge) => (
                  <li
                    key={challenge}
                    className="flex items-start gap-3 text-sm text-[#6B7280] leading-relaxed"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#A51C30] shrink-0 mt-0.5" />
                    {challenge}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </PageSection>

      {/* Technology */}
      <PageSection bg="muted" id="technology">
        <div className="grid lg:grid-cols-2 gap-10 lg:gap-14 items-center">
          <div className="relative aspect-[4/3] rounded-2xl sm:rounded-3xl overflow-hidden border border-[#15314A]/10 shadow-lg order-2 lg:order-1">
            <Image
              src={IMAGES.property3}
              alt=""
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
            <div className="absolute inset-0 bg-gradient-to-br from-[#A51C30]/25 via-transparent to-[#15314A]/35" />
          </div>
          <div className="order-1 lg:order-2">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#15314A] leading-snug">
              Building Trust Through Technology
            </h2>
            <div className="mt-5 space-y-4 text-sm sm:text-base text-[#6B7280] leading-relaxed">
              <p>Technology is at the core of everything we do.</p>
              <p>
                CiaoNest is being developed to leverage artificial intelligence, verification
                systems, and intelligent recommendation engines to help students discover housing
                opportunities that align with their preferences, budgets, and requirements.
              </p>
              <p>
                By combining innovation with trust-focused solutions, we are building a platform
                that empowers students to make better housing decisions and accommodation providers
                to reach the right audience.
              </p>
            </div>
          </div>
        </div>
      </PageSection>

      {/* Recognition & achievements */}
      <PageSection bg="navy" className="relative" id="recognition">
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-10 left-10 w-72 h-72 bg-[#A51C30]/10 rounded-full blur-3xl animate-float" />
          <div className="absolute bottom-10 right-10 w-96 h-96 bg-[#1E4A6E]/20 rounded-full blur-3xl animate-float-slow" />
        </div>
        <SectionHeader
          title="Recognition & Achievements"
          subtitle="CiaoNest has already gained recognition for its vision and innovation."
          light
        />
        <div className="grid md:grid-cols-3 gap-4 sm:gap-5">
          {achievements.map((item, i) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.text}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08, duration: 0.45 }}
                className="glass rounded-2xl p-5 sm:p-6 border border-white/10 h-full"
              >
                <div className="w-11 h-11 rounded-xl bg-[#A51C30]/20 flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5 text-[#C93A4E]" />
                </div>
                <p className="text-xs sm:text-sm text-white/55 leading-relaxed">{item.text}</p>
              </motion.div>
            );
          })}
        </div>
      </PageSection>

      {/* Registered company */}
      <PageSection bg="white" id="company">
        <div className="grid lg:grid-cols-2 gap-10 lg:gap-14 items-center">
          <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-2xl border border-[#15314A]/10 bg-[#F7F9FB] p-8 sm:p-12 shadow-md">
            <Image
              src={IMAGES.secpLogo}
              alt="Securities and Exchange Commission of Pakistan (SECP)"
              width={480}
              height={480}
              className="h-auto w-full max-w-[320px] object-contain"
              sizes="(max-width: 1024px) 70vw, 320px"
              priority={false}
            />
          </div>
          <div className="text-center lg:text-left">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-[#15314A] to-[#1E4A6E] mb-5">
              <Building2 className="w-7 h-7 text-white" />
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#15314A]">
              A Registered Pakistani Company
            </h2>
            <p className="mt-4 text-sm sm:text-base text-[#6B7280] leading-relaxed">
              CiaoNest operates as a legally registered company in Pakistan and is committed to
              building a trusted, transparent, and compliant platform for students and accommodation
              providers.
            </p>
            <p className="mt-4 text-sm sm:text-base text-[#6B7280] leading-relaxed">
              As we continue to grow, we remain focused on maintaining strong standards of
              professionalism, ethical business practices, user trust, and long-term value creation.
            </p>
          </div>
        </div>
      </PageSection>

      {/* Founder */}
      <PageSection bg="muted" id="founder">
        <motion.div
          ref={founderRef}
          initial={{ opacity: 0, y: 20 }}
          animate={founderInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.55 }}
          className="max-w-5xl mx-auto"
        >
          <div className="rounded-2xl sm:rounded-3xl border border-[#15314A]/10 bg-[#FAFBFC] overflow-hidden shadow-sm">
            <div className="grid md:grid-cols-[280px_1fr] lg:grid-cols-[320px_1fr]">
              <div className="relative min-h-[300px] md:min-h-[360px] overflow-hidden">
                <Image
                  src={IMAGES.founderPortrait}
                  alt="Professional portrait — representative image of a female founder"
                  fill
                  className="object-cover object-top"
                  sizes="320px"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#15314A] via-[#15314A]/50 to-[#15314A]/20" />
                <div className="absolute inset-0 flex flex-col items-center justify-end p-6 sm:p-8 text-center">
                  <h3 className="text-xl font-bold text-white">Momina Kanwal</h3>
                  <p className="mt-1 text-sm text-white/70">Founder & Chief Executive Officer</p>
                </div>
              </div>
              <div className="p-6 sm:p-8 lg:p-10">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#A51C30] mb-3">
                  Meet the Founder
                </p>
                <div className="space-y-4 text-sm sm:text-base text-[#4B5563] leading-relaxed">
                  <p>
                    Momina Kanwal is a Software Engineer, technology entrepreneur, and startup
                    founder with a passion for solving real-world problems through innovation. Before
                    founding CiaoNest, she built her career working across different technology
                    businesses—gaining hands-on experience in product, engineering, and scaling
                    digital ventures.
                  </p>
                  <p>
                    Her work has been recognized on a global stage: CiaoNest won funding from
                    Harvard, validating the platform&apos;s mission to transform student housing
                    through technology, transparency, and trust.
                  </p>
                  <p>
                    Recognizing the challenges students face when searching for accommodation, she
                    envisioned a platform that could bring that same rigor and innovation to
                    Pakistan&apos;s student housing market.
                  </p>
                  <p>
                    Today, she leads the vision, strategy, and development of CiaoNest, working to
                    build a platform that not only improves the student housing experience but also
                    contributes to the broader digital transformation of Pakistan&apos;s education
                    and housing ecosystem.
                  </p>
                  <p>
                    Her long-term vision is to create globally scalable technology solutions that
                    improve lives, solve meaningful challenges, and create lasting impact for future
                    generations.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </PageSection>

      {/* The future starts here */}
      <PageSection bg="white" id="the-future">
        <div className="grid lg:grid-cols-2 gap-10 lg:gap-14 items-center">
          <div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#15314A] leading-snug">
              The Future Starts Here
            </h2>
            <div className="mt-5 space-y-4 text-sm sm:text-base text-[#4B5563] leading-relaxed">
              <p>CiaoNest is more than a housing platform.</p>
              <p>
                It is a mission to create a future where students spend less time worrying about
                accommodation and more time focusing on education, growth, and opportunity.
              </p>
              <p>
                We are building the future of student housing—one trusted connection at a time.
              </p>
            </div>
          </div>

          <div className="relative aspect-[4/3] rounded-2xl sm:rounded-3xl overflow-hidden border border-[#15314A]/10 shadow-[0_20px_60px_rgba(21,49,74,0.12)]">
            <Image
              src={IMAGES.hero}
              alt=""
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#15314A]/50 via-transparent to-transparent" />
          </div>
        </div>
      </PageSection>
    </SiteLayout>
  );
}
