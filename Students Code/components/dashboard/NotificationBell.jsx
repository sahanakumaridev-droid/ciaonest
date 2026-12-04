"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { Bell, Loader2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import {
  useNotificationsList,
  useNotificationsUnreadCount,
} from "@/hooks/queries/useNotifications";
import {
  useMarkNotificationRead,
  useMarkAllNotificationsRead,
} from "@/hooks/mutations/useNotificationMutations";

export default function NotificationBell({ variant = "marketing" }) {
  const { isAuthenticated } = useAuth();
  const enabled = isAuthenticated;
  const { data: notifications = [], isLoading } = useNotificationsList({ enabled, limit: 20 });
  const { data: unreadCount = 0 } = useNotificationsUnreadCount({ enabled });
  const markReadMutation = useMarkNotificationRead();
  const markAllMutation = useMarkAllNotificationsRead();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (!ref.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  if (!isAuthenticated) return null;

  const isDashboard = variant === "dashboard";

  const handleMarkRead = (id) => {
    markReadMutation.mutate(id);
  };

  const handleMarkAll = () => {
    markAllMutation.mutate();
  };

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={
          isDashboard
            ? "relative w-10 h-10 rounded-xl flex items-center justify-center text-[#6B7280] hover:text-[#15314A] hover:bg-[#15314A]/6 transition-colors"
            : "relative w-10 h-10 rounded-lg flex items-center justify-center text-white/60 hover:text-white hover:bg-white/[0.06] transition-colors"
        }
        aria-label="Notifications"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span
            className={`absolute top-1.5 right-1.5 min-w-[8px] h-2 px-0.5 rounded-full bg-[#A51C30] ${
              isDashboard ? "ring-2 ring-white" : "ring-2 ring-[#15314A]"
            }`}
          />
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-[min(320px,calc(100vw-2rem))] rounded-xl border border-[#15314A]/10 bg-white shadow-[0_20px_60px_rgba(21,49,74,0.18)] overflow-hidden z-[1200]">
          <div className="flex items-center justify-between px-4 py-3 border-b border-[#15314A]/8">
            <p className="text-sm font-bold text-[#15314A]">Notifications</p>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAll}
                disabled={markAllMutation.isPending}
                className="text-xs text-[#A51C30] font-medium hover:underline disabled:opacity-50"
              >
                Mark all read
              </button>
            )}
          </div>
          <ul className="max-h-72 overflow-y-auto">
            {isLoading ? (
              <li className="p-6 flex justify-center">
                <Loader2 className="w-5 h-5 animate-spin text-[#A51C30]" />
              </li>
            ) : notifications.length === 0 ? (
              <li className="p-6 text-center text-sm text-[#9CA3AF]">No notifications</li>
            ) : (
              notifications.map((n) => (
                <li key={n.id}>
                  <Link
                    href={n.href ?? "/dashboard"}
                    onClick={() => {
                      if (!n.read) handleMarkRead(n.id);
                      setOpen(false);
                    }}
                    className={`block px-4 py-3 border-b border-[#15314A]/6 hover:bg-[#FAFBFC] ${
                      !n.read ? "bg-[#A51C30]/5" : ""
                    }`}
                  >
                    <p className="text-sm font-semibold text-[#15314A]">{n.title}</p>
                    <p className="text-xs text-[#6B7280] mt-0.5 line-clamp-2">{n.body}</p>
                    {n.time && (
                      <p className="text-[10px] text-[#9CA3AF] mt-1">{n.time}</p>
                    )}
                  </Link>
                </li>
              ))
            )}
          </ul>
          <Link
            href="/dashboard"
            onClick={() => setOpen(false)}
            className="block text-center text-xs font-semibold text-[#A51C30] py-3 border-t border-[#15314A]/8 hover:bg-[#FAFBFC]"
          >
            Open dashboard
          </Link>
        </div>
      )}
    </div>
  );
}
