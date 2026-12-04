"use client";

import Link from "next/link";
import {
  Facebook,
  Instagram,
  Linkedin,
  Youtube,
  Mail,
  Phone,
} from "lucide-react";
import { COMPANY, SOCIAL_LINKS } from "@/lib/company";

const quickLinks = [
  { label: "Home", href: "/" },
  { label: "Listings", href: "/properties" },
  { label: "Blog", href: "/blog" },
  { label: "Careers", href: "/careers" },
  { label: "About Us", href: "/about" },
  { label: "Contact Us", href: "/contact" },
];

const studentLinks = [
  { label: "Register", href: "/" },
  { label: "Login", href: "/" },
  { label: "How It Works", href: "/how-it-works" },
  { label: "Referral Program", href: "/#referral" },
  { label: "Submit Complaint", href: "/support" },
];

const helpLinks = [
  { label: "Help Center", href: "/help" },
  { label: "Support", href: "/support" },
  { label: "Terms of Service", href: "/terms" },
  { label: "Privacy Policy", href: "/policies" },
];

const socialLinks = [
  { icon: Facebook, href: SOCIAL_LINKS.facebook, label: "Facebook" },
  { icon: Instagram, href: SOCIAL_LINKS.instagram, label: "Instagram" },
  { icon: Linkedin, href: SOCIAL_LINKS.linkedin, label: "LinkedIn" },
  { icon: Youtube, href: SOCIAL_LINKS.youtube, label: "YouTube" },
];

function FooterLink({ href, children }) {
  const isInternal = href.startsWith("/");

  const className =
    "text-white/50 text-sm hover:text-white transition-colors relative group inline-block";

  const underline = (
    <span className="absolute -bottom-0.5 left-0 w-0 h-px bg-[#A51C30] group-hover:w-full transition-all duration-300" />
  );

  if (isInternal) {
    return (
      <Link href={href} className={className}>
        {children}
        {underline}
      </Link>
    );
  }

  return (
    <a href={href} className={className}>
      {children}
      {underline}
    </a>
  );
}

export default function Footer() {
  return (
    <footer className="bg-[#0D1B2A] relative">
      <div className="h-1 bg-gradient-to-r from-transparent via-[#A51C30] to-transparent" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 sm:gap-10">
          {/* Brand */}
          <div className="sm:col-span-2 lg:col-span-1">
            <Link href="/" className="flex items-center gap-2 mb-5">
            <div className="w-9 h-9 rounded-xl p-1 bg-white group-hover:shadow-[0_0_20px_rgba(165,28,48,0.4)] transition-shadow duration-300">
                  <img
                    src="/icon.png"
                    alt=""
                    className="w-full h-full object-contain"
                  />
                </div>
              <span className="text-xl font-bold text-white font-heading">
                Ciao<span className="gradient-text">Nest</span>
              </span>
            </Link>
            <p className="text-white/50 text-sm leading-relaxed mb-6">
              Pakistan&apos;s most trusted student accommodation platform.
              Connecting students with verified housing near universities.
            </p>
            <div className="flex gap-3">
              {socialLinks.map((social) => {
                const Icon = social.icon;
                return (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    className="w-9 h-9 rounded-full glass flex items-center justify-center hover:bg-white/10 transition-colors"
                  >
                    <Icon className="w-4 h-4 text-white/70" />
                  </a>
                );
              })}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-semibold mb-5">Quick Links</h4>
            <ul className="space-y-3">
              {quickLinks.map((link) => (
                <li key={link.label}>
                  <FooterLink href={link.href}>{link.label}</FooterLink>
                </li>
              ))}
            </ul>
          </div>

          {/* For Students */}
          <div>
            <h4 className="text-white font-semibold mb-5">For Students</h4>
            <ul className="space-y-3">
              {studentLinks.map((link) => (
                <li key={link.label}>
                  <FooterLink href={link.href}>{link.label}</FooterLink>
                </li>
              ))}
            </ul>
          </div>

          {/* Help & Legal */}
          <div>
            <h4 className="text-white font-semibold mb-5">Help & Legal</h4>
            <ul className="space-y-3">
              {helpLinks.map((link) => (
                <li key={link.label}>
                  <FooterLink href={link.href}>{link.label}</FooterLink>
                </li>
              ))}
            </ul>
          </div>

          {/* Company Information */}
          <div>
            <h4 className="text-white font-semibold mb-5">Company Information</h4>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-[#A51C30] mt-0.5 shrink-0" />
                <a
                  href={`mailto:${COMPANY.email}`}
                  className="text-white/50 text-sm hover:text-white transition-colors break-all"
                >
                  {COMPANY.email}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-[#A51C30] mt-0.5 shrink-0" />
                <a
                  href={`tel:${COMPANY.phoneTel}`}
                  className="text-white/50 text-sm hover:text-white transition-colors"
                >
                  {COMPANY.phone}
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col gap-4">
          {/* <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-4 gap-y-2 text-xs">
            {helpLinks.map((link) => (
              <FooterLink key={link.href} href={link.href}>
                {link.label}
              </FooterLink>
            ))}
          </div> */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <p className="text-white/30 text-xs text-center sm:text-left">
              &copy; {new Date().getFullYear()} CiaoNest Pakistan. All rights
              reserved.
            </p>
            {/* <p className="text-white/30 text-xs flex items-center justify-center sm:justify-end gap-1 flex-wrap">
              Made with{" "}
              <Heart className="w-3 h-3 text-[#A51C30] fill-[#A51C30]" /> 
              by{" "}
              <a
                href="https://wa.me/+923054258257"
                target="_blank"
                rel="noopener noreferrer"
                className="text-white/50 hover:text-[#A51C30] font-medium transition-colors underline-offset-2 hover:underline"
                aria-label="Contact AyyanSolutions on WhatsApp"
              >
                AyyanSolutions
              </a>
            </p> */}
          </div>
        </div>
      </div>
    </footer>
  );
}
