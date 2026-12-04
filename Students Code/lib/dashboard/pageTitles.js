export const DASHBOARD_PAGE_TITLES = {
  "/dashboard": "Overview",
  "/dashboard/saved": "Saved",
  "/dashboard/messages": "Messages",
  "/dashboard/bookings": "Bookings",
  "/dashboard/opportunities": "Opportunities",
  "/dashboard/jobs": "Careers",
  "/dashboard/support": "Support",
  "/dashboard/referrals": "Referrals",
  "/dashboard/reviews": "Reviews",
  "/dashboard/profile": "Profile",
  "/dashboard/settings": "Settings",
};

export function getDashboardPageTitle(pathname) {
  if (pathname.startsWith("/dashboard/opportunities/")) return "Opportunity";
  return DASHBOARD_PAGE_TITLES[pathname] ?? "Dashboard";
}
