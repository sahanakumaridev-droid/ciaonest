"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

/**
 * @param {{
 *   page: number,
 *   totalPages: number,
 *   total?: number,
 *   onPageChange: (page: number) => void,
 *   suffix?: string,
 *   className?: string,
 * }} props
 */
export default function ListPager({
  page,
  totalPages,
  total,
  onPageChange,
  suffix = "items",
  className = "",
}) {
  if (totalPages <= 1) return null;

  return (
    <div
      className={`flex items-center justify-between gap-2 px-3 py-2 border-t border-[#15314A]/10 bg-[#FAFBFC] text-[10px] ${className}`}
    >
      <button
        type="button"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
        className="p-1.5 rounded-md border border-[#15314A]/12 disabled:opacity-40 hover:bg-white"
        aria-label="Previous page"
      >
        <ChevronLeft className="w-3.5 h-3.5" />
      </button>
      <span className="text-[#6B7280] font-semibold tabular-nums">
        {page} / {totalPages}
        {total != null ? ` · ${total} ${suffix}` : ""}
      </span>
      <button
        type="button"
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
        className="p-1.5 rounded-md border border-[#15314A]/12 disabled:opacity-40 hover:bg-white"
        aria-label="Next page"
      >
        <ChevronRight className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
