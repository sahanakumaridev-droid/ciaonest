"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Heart,
  User,
  Settings,
  LogOut,
  ChevronDown,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import NotificationBell from "@/components/dashboard/NotificationBell";

export default function NavbarUserMenu({ onNavigate }) {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (!ref.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  if (!user) return null;

  const initial = user.fullName?.charAt(0)?.toUpperCase() ?? "S";

  const handleLogout = async () => {
    setOpen(false);
    onNavigate?.();
    await logout();
    router.replace("/");
  };

  return (
    <div className="flex items-center gap-1.5">
      <NotificationBell />
      <div className="relative" ref={ref}>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-xl hover:bg-white/[0.06] transition-colors min-h-[40px]"
          aria-expanded={open}
          aria-haspopup="menu"
        >
          <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#A51C30] to-[#C93A4E] flex items-center justify-center text-white text-sm font-bold shadow-md shadow-[#A51C30]/25">
            {initial}
          </span>
          <span className="hidden md:inline text-[13px] font-medium text-white/85 max-w-[100px] truncate">
            {user.fullName?.split(" ")[0]}
          </span>
          <ChevronDown
            className={`w-3.5 h-3.5 text-white/40 hidden md:block transition-transform ${open ? "rotate-180" : ""}`}
          />
        </button>

        {open && (
          <div
            className="absolute right-0 top-full mt-2 w-52 rounded-xl border border-[#15314A]/10 bg-white shadow-[0_20px_60px_rgba(21,49,74,0.2)] py-1.5 z-[1200] overflow-hidden"
            role="menu"
          >
            <div className="px-4 py-3 border-b border-[#15314A]/8">
              <p className="text-sm font-semibold text-[#15314A] truncate">{user.fullName}</p>
              <p className="text-xs text-[#9CA3AF] truncate">{user.email}</p>
            </div>
            {[
              { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
              { href: "/dashboard/saved", label: "Saved", icon: Heart },
              { href: "/dashboard/profile", label: "Profile", icon: User },
              { href: "/dashboard/settings", label: "Settings", icon: Settings },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  role="menuitem"
                  onClick={() => {
                    setOpen(false);
                    onNavigate?.();
                  }}
                  className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#4B5563] hover:bg-[#FAFBFC] hover:text-[#15314A]"
                >
                  <Icon className="w-4 h-4 text-[#A51C30]" />
                  {item.label}
                </Link>
              );
            })}
            <button
              type="button"
              role="menuitem"
              onClick={handleLogout}
              className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 border-t border-[#15314A]/8 mt-1"
            >
              <LogOut className="w-4 h-4" />
              Log out
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
