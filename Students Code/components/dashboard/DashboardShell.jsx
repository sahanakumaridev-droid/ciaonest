"use client";

import DashboardTopbar from "@/components/dashboard/DashboardTopbar";
import DashboardSidebar from "@/components/dashboard/DashboardSidebar";
import DashboardMobileNav from "@/components/dashboard/DashboardMobileNav";

export default function DashboardShell({ children }) {
  return (
    <div className="dashboard-app flex flex-col min-h-[100dvh] bg-[#f4f5f7]">
      <DashboardTopbar />
      <div className="dashboard-shell flex-1 pb-[calc(4.75rem+env(safe-area-inset-bottom,0px))] md:pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8">
          <div className="dashboard-layout">
            <DashboardSidebar />
            <div className="dashboard-main min-w-0">{children}</div>
          </div>
        </div>
      </div>
      <DashboardMobileNav />
    </div>
  );
}
