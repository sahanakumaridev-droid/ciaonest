"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Menu,
  X,
  ExternalLink,
} from "lucide-react";
import { DASHBOARD_NAV } from "@/lib/dashboard/navItems";
import { getDashboardPageTitle } from "@/lib/dashboard/pageTitles";
import { useStudentData } from "@/context/StudentDataContext";
import DashboardUserMenu from "@/components/dashboard/DashboardUserMenu";

function navBadgeCount(key, { unreadMessages, activeBookings }) {
  if (key === "messages") return unreadMessages;
  if (key === "bookings") return activeBookings;
  return 0;
}

export default function DashboardTopbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { unreadMessages, activeBookings } = useStudentData();
  const pageTitle = getDashboardPageTitle(pathname);

  return (
    <>
      <header className="dashboard-topbar">
        <div className="dashboard-topbar__inner">
          {/* Brand */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="md:hidden w-10 h-10 rounded-xl flex items-center justify-center text-[#15314A] hover:bg-[#15314A]/6 transition-colors"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <Link href="/dashboard" className="flex items-center gap-2.5 shrink-0 group">
              <div className="w-9 h-9 rounded-xl p-1 bg-white group-hover:shadow-[0_0_20px_rgba(165,28,48,0.4)] transition-shadow duration-300">
                <img
                  src="/icon.png"
                  alt=""
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="hidden sm:block min-w-0">
                <span className="flex items-baseline gap-0.5 font-heading font-bold text-[#15314A]">
                  <span className="text-base">Ciao</span>
                  <span className="text-base text-[#A51C30]">Nest</span>
                </span>
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#9CA3AF] leading-none mt-0.5">
                  Student
                </span>
              </div>
            </Link>
          </div>

          {/* Page title — tablet center when sidebar hidden */}
          <p className="md:hidden absolute left-1/2 -translate-x-1/2 text-sm font-semibold text-[#15314A] truncate max-w-[42vw] pointer-events-none">
            {pageTitle}
          </p>

          {/* Spacer desktop — sidebar handles nav */}
          <div className="hidden md:block flex-1" aria-hidden />

          {/* Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2 ml-auto shrink-0">
            <Link
              href="/"
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-[#6B7280] hover:text-[#15314A] hover:bg-[#15314A]/5 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Website
            </Link>
            <Link
              href="/properties"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-[#A51C30] to-[#C93A4E] shadow-sm hover:brightness-105 transition-all min-h-[36px]"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Find housing</span>
              <span className="md:hidden">Search</span>
            </Link>
            <DashboardUserMenu />
          </div>
        </div>
      </header>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[1190] md:hidden"
          >
            <div
              className="absolute inset-0 bg-[#0A1628]/50 backdrop-blur-sm"
              onClick={() => setMobileOpen(false)}
              aria-hidden
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 320 }}
              className="absolute left-0 top-0 bottom-0 w-[min(300px,88vw)] bg-white shadow-2xl flex flex-col"
            >
              <div className="flex items-center justify-between px-4 h-14 border-b border-[#15314A]/10">
                <span className="font-heading font-bold text-[#15314A]">Menu</span>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="w-10 h-10 rounded-xl flex items-center justify-center hover:bg-[#15314A]/6"
                  aria-label="Close menu"
                >
                  <X className="w-5 h-5 text-[#15314A]" />
                </button>
              </div>
              <nav className="flex-1 overflow-y-auto p-3 space-y-1">
                {DASHBOARD_NAV.map((item) => {
                  const Icon = item.icon;
                  const active = item.exact
                    ? pathname === item.href
                    : pathname === item.href || pathname.startsWith(`${item.href}/`);
                  const count = item.badgeKey
                    ? navBadgeCount(item.badgeKey, { unreadMessages, activeBookings })
                    : 0;

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${active
                          ? "bg-[#A51C30] text-white shadow-md shadow-[#A51C30]/20"
                          : "text-[#4B5563] hover:bg-[#FAFBFC]"
                        }`}
                    >
                      <Icon className="w-5 h-5 shrink-0" />
                      <span className="flex-1">{item.label}</span>
                      {count > 0 && (
                        <span
                          className={`min-w-[20px] h-5 px-1.5 rounded-full text-[10px] font-bold flex items-center justify-center ${active ? "bg-white/20 text-white" : "bg-[#A51C30] text-white"
                            }`}
                        >
                          {count}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </nav>
              <div className="p-4 border-t border-[#15314A]/10 space-y-2">
                <Link
                  href="/properties"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center gap-2 w-full py-3 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#A51C30] to-[#C93A4E]"
                >
                  <Search className="w-4 h-4" />
                  Find housing
                </Link>
                <Link
                  href="/"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center gap-2 w-full py-3 rounded-xl text-sm font-medium text-[#15314A] border border-[#15314A]/12"
                >
                  <ExternalLink className="w-4 h-4" />
                  Back to website
                </Link>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
