import SiteLayout from "@/components/layout/SiteLayout";
import DashboardGuard from "@/components/dashboard/DashboardGuard";
import DashboardShell from "@/components/dashboard/DashboardShell";
import DashboardErrorBoundary from "@/components/dashboard/DashboardErrorBoundary";

export const metadata = {
  title: "Dashboard | CiaoNest",
  description: "Your student dashboard — saved properties, messages, bookings, and profile.",
};

export default function DashboardLayout({ children }) {
  return (
    <SiteLayout hideFooter hideBackToTop hideNavbar>
      <DashboardGuard>
        <DashboardErrorBoundary>
          <DashboardShell>{children}</DashboardShell>
        </DashboardErrorBoundary>
      </DashboardGuard>
    </SiteLayout>
  );
}
