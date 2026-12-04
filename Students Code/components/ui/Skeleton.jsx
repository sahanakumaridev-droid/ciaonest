"use client";

import { cn } from "@/lib/utils";

export default function Skeleton({ className, ...props }) {
  return (
    <div
      className={cn("skeleton-shimmer rounded-md bg-[#E8EDF2]", className)}
      aria-hidden
      {...props}
    />
  );
}
