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

export default function DashboardSidebar() {
  const pathname = usePathname();
  const { unreadMessages, activeBookings } = useStudentData();

  return (
    <aside className="dashboard-sidebar hidden lg:flex flex-col">
      <nav className="flex-1 space-y-1 p-3">
        {DASHBOARD_NAV.map((item) => {
          const Icon = item.icon;
          const active = item.exact
            ? pathname === item.href
            : pathname === item.href || pathname.startsWith(`${item.href}/`);
          const count = item.badgeKey
            ? badgeCount(item.badgeKey, { unreadMessages, activeBookings })
            : 0;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`dashboard-sidebar__link ${active ? "dashboard-sidebar__link--active" : ""}`}
            >
              <Icon className="w-[18px] h-[18px] shrink-0" />
              <span className="flex-1 truncate">{item.label}</span>
              {count > 0 && (
                <span className="dashboard-sidebar__badge">{count}</span>
              )}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
