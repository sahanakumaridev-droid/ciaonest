"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { DASHBOARD_NAV } from "@/lib/dashboard/navItems";
import { useStudentData } from "@/context/StudentDataContext";

function badgeCount(key, { unreadMessages, activeBookings }) {
  if (key === "messages") return unreadMessages;
  if (key === "bookings") return activeBookings;
  return 0;
}

export default function DashboardMobileNav() {
  const pathname = usePathname();
  const { unreadMessages, activeBookings } = useStudentData();

  return (
    <nav className="dashboard-mobile-nav md:hidden" aria-label="Dashboard navigation">
      <div className="dashboard-mobile-nav__scroll">
        {DASHBOARD_NAV.map((item) => {
          const Icon = item.icon;
          const active = item.exact
            ? pathname === item.href
            : pathname === item.href || pathname.startsWith(`${item.href}/`);
          const count = item.badgeKey
            ? badgeCount(item.badgeKey, { unreadMessages, activeBookings })
            : 0;
          const label = item.mobileLabel ?? item.label;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`dashboard-mobile-nav__item ${active ? "dashboard-mobile-nav__item--active" : ""}`}
            >
              <span className="relative flex items-center justify-center">
                <Icon className="w-5 h-5" strokeWidth={active ? 2.25 : 2} />
                {count > 0 && (
                  <span className="dashboard-mobile-nav__badge">
                    {count > 9 ? "9+" : count}
                  </span>
                )}
              </span>
              <span className="dashboard-mobile-nav__label">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
