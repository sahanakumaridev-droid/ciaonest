"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Gift,
  Copy,
  Check,
  Share2,
  UserPlus,
  Wallet,
  Sparkles,
  Send,
  Users,
  BadgeCheck,
  ArrowRight,
  Loader2,
  Mail,
} from "lucide-react";
import { toast } from "sonner";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import { useAuth } from "@/context/AuthContext";
import { useReferralStats } from "@/hooks/queries/useReferrals";
import { useReferralInvite } from "@/hooks/mutations/useStudentProfileMutation";
import ErrorTraits from "@/lib/traits/error.traits";

const steps = [
  {
    icon: Share2,
    title: "Share your link",
    text: "Send your code to friends hunting for housing near campus.",
  },
  {
    icon: UserPlus,
    title: "They sign up",
    text: "Friends create a free CiaoNest account using your link or code.",
  },
  {
    icon: Wallet,
    title: "You earn points",
    text: "You receive 250 points for each friend who successfully signs up.",
  },
];

const perks = [
  "Students & partners across Pakistan",
  "250 points per successful signup",
  "Unlimited referrals",
];

export default function ReferralsContent() {
  const { user } = useAuth();
  const { data: stats, isLoading, isError } = useReferralStats();
  const inviteMutation = useReferralInvite();
  const [copied, setCopied] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [shareLink, setShareLink] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");

  const code = stats?.referralCode ?? user?.referralCode ?? "";

  useEffect(() => {
    if (typeof window !== "undefined" && code) {
      setShareLink(`${window.location.origin}/signup?ref=${encodeURIComponent(code)}`);
    }
  }, [code]);

  const points = stats?.points ?? 0;
  const invites = stats?.invitesSent ?? 0;
  const signups = stats?.signups ?? 0;
  const bookings = stats?.completedBookings ?? 0;
  const referrals = stats?.referrals ?? [];

  const copyText = async (text, which) => {
    try {
      await navigator.clipboard.writeText(text);
      if (which === "link") {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } else {
        setCopiedCode(true);
        setTimeout(() => setCopiedCode(false), 2000);
      }
    } catch {
      /* ignore */
    }
  };

  const shareWhatsApp = () => {
    const text = encodeURIComponent(
      `Hey! I'm using CiaoNest for verified student housing near campus. Sign up with my link and I'll earn referral points: ${shareLink}`,
    );
    window.open(`https://wa.me/?text=${text}`, "_blank", "noopener");
  };

  const sendInvite = async (e) => {
    e.preventDefault();
    const email = inviteEmail.trim();
    if (!email) return;
    try {
      await inviteMutation.mutateAsync({ referredEmail: email });
      toast.success("Invite recorded", {
        description: "We'll track signups from this email.",
      });
      setInviteEmail("");
    } catch (error) {
      toast.error(ErrorTraits.normalize(error).message);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-[#A51C30]" />
      </div>
    );
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      <DashboardHeader
        title="Referral program"
        subtitle="Invite friends and earn 250 points per signup"
      />

      {isError && (
        <p className="text-sm text-[#A51C30] font-medium">
          Could not load referral stats. Check that the API is running.
        </p>
      )}

      <section className="referral-hero">
        <div className="referral-hero__glow referral-hero__glow--crimson" aria-hidden />
        <div className="referral-hero__glow referral-hero__glow--navy" aria-hidden />

        <div className="referral-hero__grid">
          <div className="referral-hero__copy">
            <div className="referral-hero__badge">
              <Sparkles className="w-3.5 h-3.5" />
              Referral rewards
            </div>
            <h2 className="referral-hero__title">Your referral rewards</h2>
            <p className="referral-hero__lead">
              Share CiaoNest with classmates. You earn{" "}
              <strong>250 points</strong> every time someone signs up with your referral.
            </p>
            <div className="referral-hero__balance">
              <p className="referral-hero__balance-label">Your points balance</p>
              <p className="referral-hero__balance-value">
                {points.toLocaleString()}
                <span className="referral-hero__balance-currency"> pts</span>
              </p>
              <p className="referral-hero__balance-hint">
                +250 points added automatically when a referral signs up
              </p>
            </div>
          </div>
          <div className="referral-hero__visual" aria-hidden>
            <div className="referral-hero__icon-ring">
              <Gift className="w-10 h-10 text-white" />
            </div>
            <div className="referral-hero__orb referral-hero__orb--1" />
            <div className="referral-hero__orb referral-hero__orb--2" />
          </div>
        </div>

        <div className="referral-hero__stats">
          {[
            { label: "Invites sent", value: invites, icon: Send },
            { label: "Sign-ups", value: signups, icon: Users },
            { label: "Bookings", value: bookings, icon: BadgeCheck },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div key={stat.label} className="referral-hero__stat">
                <div className="referral-hero__stat-icon">
                  <Icon className="w-4 h-4" />
                </div>
                <p className="referral-hero__stat-value">{stat.value}</p>
                <p className="referral-hero__stat-label">{stat.label}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="dashboard-card referral-share-card">
        <h2 className="text-base sm:text-lg font-bold text-[#15314A] font-heading mb-1">
          Invite by email
        </h2>
        <p className="text-xs sm:text-sm text-[#6B7280] mb-4">
          We&apos;ll track when they register with this address.
        </p>
        <form onSubmit={sendInvite} className="flex flex-col sm:flex-row gap-2.5 mb-6">
          <div className="relative flex-1">
            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9CA3AF]" />
            <input
              type="email"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              placeholder="friend@university.edu.pk"
              required
              className="w-full pl-11 pr-4 py-3 rounded-xl border border-[#15314A]/12 text-sm outline-none focus:border-[#A51C30]/40"
            />
          </div>
          <button
            type="submit"
            disabled={inviteMutation.isPending}
            className="referral-btn referral-btn--primary shrink-0 px-6"
          >
            {inviteMutation.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <Send className="w-4 h-4" />
                Send invite
              </>
            )}
          </button>
        </form>

        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-4">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-[#15314A] font-heading">
              Share your referral link
            </h2>
            <p className="text-xs sm:text-sm text-[#6B7280] mt-1">
              Anyone who signs up with this link is tracked to your account.
            </p>
          </div>
          {code && (
            <button
              type="button"
              onClick={() => copyText(code, "code")}
              className="referral-code-chip shrink-0 self-start"
            >
              {copiedCode ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  Copied code
                </>
              ) : (
                <>
                  <span className="text-[#9CA3AF] font-normal">Code</span>
                  <span className="font-bold text-[#15314A]">{code}</span>
                  <Copy className="w-3.5 h-3.5 text-[#A51C30]" />
                </>
              )}
            </button>
          )}
        </div>

        <div className="referral-link-box">
          <input
            type="text"
            readOnly
            value={shareLink || (code ? `…?ref=${code}` : "")}
            className="referral-link-box__input"
            aria-label="Referral link"
          />
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5 mt-4">
          <button
            type="button"
            onClick={() => copyText(shareLink || `https://ciaonest.pk/?ref=${code}`, "link")}
            className="referral-btn referral-btn--primary flex-1"
            disabled={!code}
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? "Link copied!" : "Copy link"}
          </button>
          <button
            type="button"
            onClick={shareWhatsApp}
            disabled={!shareLink}
            className="referral-btn referral-btn--whatsapp flex-1"
          >
            <Share2 className="w-4 h-4" />
            Share on WhatsApp
          </button>
        </div>
      </section>

      {referrals.length > 0 && (
        <section className="dashboard-card">
          <h2 className="text-base font-bold text-[#15314A] mb-4">Your invites</h2>
          <ul className="divide-y divide-[#15314A]/8">
            {referrals.map((r) => (
              <li key={r.id} className="py-3 flex flex-wrap justify-between gap-2 text-sm">
                <span className="font-medium text-[#15314A]">{r.referredEmail}</span>
                <span className="text-xs text-[#6B7280]">
                  {r.signupCompleted
                    ? `Signed up · +${r.creditPoints} pts`
                    : "Invite sent"}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <ul className="grid sm:grid-cols-3 gap-2.5">
        {perks.map((perk) => (
          <li
            key={perk}
            className="flex items-center gap-2 rounded-xl border border-[#15314A]/10 bg-white px-3.5 py-2.5 text-xs sm:text-sm text-[#4B5563] shadow-sm"
          >
            <Check className="w-4 h-4 text-emerald-600 shrink-0" />
            {perk}
          </li>
        ))}
      </ul>

      <section className="dashboard-card">
        <h2 className="text-base sm:text-lg font-bold text-[#15314A] font-heading mb-1">
          How it works
        </h2>
        <p className="text-xs sm:text-sm text-[#6B7280] mb-5">
          Three simple steps to start earning with friends.
        </p>
        <div className="referral-steps">
          {steps.map((step, i) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={step.title}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08, duration: 0.4 }}
                className="referral-step"
              >
                <div className="referral-step__number">{i + 1}</div>
                <div className="referral-step__icon">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="referral-step__title">{step.title}</h3>
                <p className="referral-step__text">{step.text}</p>
              </motion.div>
            );
          })}
        </div>
      </section>

      <section className="dashboard-card bg-[#FAFBFC] border-dashed border-[#15314A]/15 text-center">
        <p className="text-sm text-[#6B7280]">
          Program rules may change. Points are issued per active referral policy.
        </p>
        <Link
          href="/contact"
          className="inline-flex items-center gap-1.5 mt-3 text-sm font-semibold text-[#A51C30] hover:underline"
        >
          Questions? Contact our team
          <ArrowRight className="w-4 h-4" />
        </Link>
      </section>
    </div>
  );
}
