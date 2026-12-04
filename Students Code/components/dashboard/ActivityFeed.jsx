"use client";

import { Heart, MessageCircle, CalendarCheck, Sparkles } from "lucide-react";

const icons = {
  saved: Heart,
  message: MessageCircle,
  viewing: CalendarCheck,
  default: Sparkles,
};

function formatWhen(iso) {
  const diff = Date.now() - new Date(iso).getTime();
  const hours = Math.floor(diff / 3600000);
  if (hours < 1) return "Just now";
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export default function ActivityFeed({ items = [], limit = 5 }) {
  const list = items.slice(0, limit);

  if (!list.length) {
    return (
      <p className="text-sm text-[#9CA3AF] py-4 text-center">
        No recent activity yet. Save a property to get started.
      </p>
    );
  }

  return (
    <ul className="space-y-3">
      {list.map((item) => {
        const Icon = icons[item.type] ?? icons.default;
        return (
          <li
            key={item.id}
            className="flex gap-3 p-3 rounded-xl bg-[#FAFBFC] border border-[#15314A]/8"
          >
            <div className="w-9 h-9 rounded-lg bg-[#15314A]/8 flex items-center justify-center shrink-0">
              <Icon className="w-4 h-4 text-[#A51C30]" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm text-[#15314A] leading-snug">{item.message}</p>
              <p className="text-[11px] text-[#9CA3AF] mt-1">{formatWhen(item.createdAt)}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
