"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Mail, Phone, Clock } from "lucide-react";
import ContactForm from "@/components/contact/ContactForm";
import { COMPANY } from "@/lib/company";
import SiteLayout from "@/components/layout/SiteLayout";
import PageHero from "@/components/layout/PageHero";
import PageSection from "@/components/layout/PageSection";

const contactCards = [
  {
    icon: Mail,
    title: "Email",
    value: COMPANY.email,
    href: `mailto:${COMPANY.email}`,
  },
  {
    icon: Phone,
    title: "Phone",
    value: COMPANY.phone,
    href: `tel:${COMPANY.phoneTel}`,
  },
  {
    icon: Clock,
    title: "Hours",
    value: "Mon – Sat, 9:00 AM – 6:00 PM (PKT)",
    href: null,
  },
];

export default function ContactPageContent() {
  const cardsRef = useRef(null);
  const cardsInView = useInView(cardsRef, { once: true, margin: "-80px" });

  return (
    <SiteLayout>
      <PageHero
        badge="Contact"
        title="Get in"
        titleAccent="Touch"
        subtitle="Reach our team for questions about properties, accounts, referrals, or partnerships."
      />

      <PageSection bg="muted" id="contact-info">
        <div ref={cardsRef} className="text-center mb-10 sm:mb-12">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={cardsInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5 }}
          >
            <h2 className="text-3xl sm:text-4xl font-bold text-[#15314A]">
              Company <span className="gradient-text">Information</span>
            </h2>
            <p className="mt-3 text-[#6B7280] max-w-xl mx-auto text-sm sm:text-base">
              We&apos;re here to help students and partners across Pakistan.
            </p>
          </motion.div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {contactCards.map((card, i) => {
            const Icon = card.icon;
            const cardInner = (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={cardsInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.45, delay: i * 0.07 }}
                className="tilt-card h-full group"
              >
                <div className="h-full rounded-2xl border border-[#15314A]/8 bg-white p-5 sm:p-6 shadow-sm hover:shadow-xl hover:border-[#A51C30]/20 transition-all duration-300">
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#A51C30] to-[#C93A4E] flex items-center justify-center mb-4 group-hover:scale-110 group-hover:shadow-lg group-hover:shadow-[#A51C30]/25 transition-all duration-300">
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#A51C30] mb-1.5">
                    {card.title}
                  </p>
                  <p className="text-sm text-[#4B5563] leading-relaxed">{card.value}</p>
                </div>
              </motion.div>
            );

            if (card.href) {
              return (
                <a
                  key={card.title}
                  href={card.href}
                  className="block h-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A51C30] rounded-2xl"
                >
                  {cardInner}
                </a>
              );
            }
            return <div key={card.title}>{cardInner}</div>;
          })}
        </div>
      </PageSection>

      <PageSection bg="white">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-8 sm:mb-10">
            <h2 className="text-3xl sm:text-4xl font-bold text-[#15314A]">
              Send a <span className="gradient-text">Message</span>
            </h2>
            <p className="mt-3 text-[#6B7280] text-sm sm:text-base">
              Fill out the form and we&apos;ll get back to you within 1–2 business days.
            </p>
          </div>

          <ContactForm />
        </div>
      </PageSection>
    </SiteLayout>
  );
}
