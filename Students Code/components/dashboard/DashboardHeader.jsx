"use client";

import { useAuth } from "@/context/AuthContext";

export default function DashboardHeader({ title, subtitle }) {
  const { user } = useAuth();
  const firstName = user?.fullName?.split(" ")[0] ?? "Student";
  const uniShort = user?.university?.split(" - ")[0] ?? "Set your university";
  const city = user?.city ?? "Pakistan";

  return (
    <div className="dashboard-header">
      <div className="min-w-0 flex-1">
        <h1 className="text-xl sm:text-2xl font-bold text-[#15314A] font-heading leading-tight truncate">
          {title ?? `Assalam-o-Alaikum, ${firstName}`}
        </h1>
        <p className="mt-1 text-sm text-[#6B7280] truncate">
          {subtitle ?? `${uniShort} · ${city}`}
        </p>
      </div>
    </div>
  );
}
