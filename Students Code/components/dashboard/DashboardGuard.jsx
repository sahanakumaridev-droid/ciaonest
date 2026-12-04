"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { buildLoginRedirectUrl } from "@/lib/auth/redirect";

export default function DashboardGuard({ children }) {
  const { isAuthenticated, isHydrated, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isHydrated) return;
    if (!isAuthenticated) {
      router.replace(buildLoginRedirectUrl(pathname));
    }
  }, [isHydrated, isAuthenticated, router, pathname]);

  if (!isHydrated || isLoading || !isAuthenticated) {
    return (
      <div className="dashboard-shell min-h-[60vh] flex items-center justify-center bg-[#f4f5f7]">
        <div className="text-center px-4">
          <div className="w-10 h-10 border-2 border-[#A51C30]/30 border-t-[#A51C30] rounded-full animate-spin mx-auto" />
          <p className="mt-4 text-sm text-[#6B7280]">Loading your dashboard…</p>
        </div>
      </div>
    );
  }

  return children;
}
