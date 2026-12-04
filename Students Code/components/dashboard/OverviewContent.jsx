"use client";

import Link from "next/link";
import { Heart, MessageCircle, CalendarCheck, Gift, CheckCircle2, ArrowRight } from "lucide-react";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import DashboardStatCard from "@/components/dashboard/DashboardStatCard";
import DashboardOverviewSkeleton from "@/components/dashboard/DashboardOverviewSkeleton";
import ActivityFeed from "@/components/dashboard/ActivityFeed";
import SavedPropertyCard from "@/components/dashboard/SavedPropertyCard";
import AIRecommendations from "@/components/dashboard/AIRecommendations";
import OpportunitiesOverview from "@/components/dashboard/OpportunitiesOverview";
import { useStudentData } from "@/context/StudentDataContext";
import { useAuth } from "@/context/AuthContext";
import { useReferralStats } from "@/hooks/queries/useReferrals";
import { useDashboardActivity } from "@/hooks/queries/useDashboardActivity";

const checklist = [
  { key: "profile", label: "Complete your profile", href: "/dashboard/profile" },
  { key: "save", label: "Save 3 properties", href: "/dashboard/saved" },
  { key: "message", label: "Contact a landlord", href: "/dashboard/messages" },
];

export default function OverviewContent() {
  const { user } = useAuth();
  const { isReady, unreadMessages, activeBookings, savedProperties, hasMessages } =
    useStudentData();

  const { data: referralStats } = useReferralStats();
  const activity = useDashboardActivity();
  const savedPreview = savedProperties.slice(0, 3);
  const savedCount = savedProperties.length;
  const referralPoints = referralStats?.points ?? 0;
  const profileDone = Boolean(user?.university && user?.phone);
  const checklistDone = {
    profile: profileDone,
    save: savedCount >= 3,
    message: hasMessages,
  };

  if (!isReady) {
    return <DashboardOverviewSkeleton />;
  }

  return (
    <div className="space-y-6">
      <DashboardHeader />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <DashboardStatCard
          label="Saved"
          value={savedCount}
          href="/dashboard/saved"
          icon={Heart}
          accent="crimson"
        />
        <DashboardStatCard
          label="Unread chats"
          value={unreadMessages}
          href="/dashboard/messages"
          icon={MessageCircle}
        />
        <DashboardStatCard
          label="Active bookings"
          value={activeBookings}
          href="/dashboard/bookings"
          icon={CalendarCheck}
        />
        <DashboardStatCard
          label="Referral points"
          value={referralPoints ? referralPoints.toLocaleString() : "—"}
          href="/dashboard/referrals"
          icon={Gift}
          accent="crimson"
        />
      </div>

      {savedCount < 3 && (
        <section className="dashboard-card">
          <h2 className="text-sm font-bold text-[#15314A] mb-3">Getting started</h2>
          <ul className="space-y-2">
            {checklist.map((item) => (
              <li key={item.key}>
                <Link
                  href={item.href}
                  className="flex items-center gap-3 p-3 rounded-xl border border-[#15314A]/8 hover:border-[#A51C30]/25 transition-colors"
                >
                  <CheckCircle2
                    className={`w-5 h-5 shrink-0 ${
                      checklistDone[item.key] ? "text-emerald-600" : "text-[#D1D5DB]"
                    }`}
                  />
                  <span
                    className={`text-sm flex-1 ${
                      checklistDone[item.key]
                        ? "text-[#6B7280] line-through"
                        : "text-[#15314A] font-medium"
                    }`}
                  >
                    {item.label}
                  </span>
                  <ArrowRight className="w-4 h-4 text-[#9CA3AF]" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <AIRecommendations savedIds={savedProperties.map((p) => p.id)} />

      <OpportunitiesOverview />

      <section className="dashboard-card">
        <div className="flex items-center justify-between gap-3 mb-4">
          <h2 className="text-lg font-bold text-[#15314A] font-heading">Your saved homes</h2>
          {savedCount > 0 && (
            <Link
              href="/dashboard/saved"
              className="text-xs font-semibold text-[#A51C30] hover:underline"
            >
              View all ({savedCount})
            </Link>
          )}
        </div>
        {savedPreview.length ? (
          <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {savedPreview.map((p) => (
              <SavedPropertyCard key={p.id} property={p} />
            ))}
          </div>
        ) : (
          <div className="text-center py-10 px-4 rounded-xl border border-dashed border-[#15314A]/15 bg-[#FAFBFC]">
            <Heart className="w-10 h-10 text-[#A51C30]/40 mx-auto mb-3" />
            <p className="text-sm text-[#6B7280]">No saved properties yet</p>
            <Link href="/properties" className="btn-primary inline-flex mt-4 px-5 py-2.5 text-sm">
              <span className="relative z-10">Browse properties</span>
            </Link>
          </div>
        )}
      </section>

      <section className="dashboard-card">
        <h2 className="text-lg font-bold text-[#15314A] font-heading mb-4">Recent activity</h2>
        <ActivityFeed items={activity} />
      </section>
    </div>
  );
}
