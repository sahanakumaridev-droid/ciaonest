"use client";

import Link from "next/link";
import { MapPin, AlertCircle } from "lucide-react";

/**
 * @param {{ message?: string, onDismiss?: () => void }} props
 */
export default function MapUnavailableOverlay({ message, onDismiss }) {
  return (
    <div
      className="absolute inset-0 z-[30] flex items-center justify-center p-4 sm:p-6 bg-[#e8edf2]/95 backdrop-blur-sm"
      role="alert"
    >
      <div className="w-full max-w-md rounded-2xl border border-[#15314A]/12 bg-white shadow-[0_16px_48px_rgba(21,49,74,0.12)] p-5 sm:p-6 text-left">
        <div className="flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50">
            <AlertCircle className="w-5 h-5 text-amber-700" aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <h3 className="text-base font-bold text-[#15314A] font-heading">
              Map view is unavailable right now
            </h3>
            <p className="mt-2 text-sm text-[#4B5563] leading-relaxed">
              {message || (
                <>
                  Google Maps needs billing and an allowed domain key for{" "}
                  <strong className="text-[#15314A]">ciaonest.com</strong>. You can
                  still browse all listings in the list — nothing is missing from search.
                </>
              )}
            </p>
            <ul className="mt-3 space-y-1.5 text-xs text-[#6B7280] list-disc pl-4">
              <li>Enable billing on the Google Cloud project</li>
              <li>Allow referrers: ciaonest.com and landlord.ciaonest.com</li>
            </ul>
            <div className="mt-4 flex flex-col xs:flex-row gap-2">
              <Link
                href="/support"
                className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-xl bg-[#A51C30] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#C93A4E] transition-colors"
              >
                Contact support
              </Link>
              {onDismiss ? (
                <button
                  type="button"
                  onClick={onDismiss}
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-xl border border-[#15314A]/15 px-4 py-2.5 text-sm font-semibold text-[#15314A] hover:bg-[#F8F9FB]"
                >
                  Browse list only
                </button>
              ) : null}
            </div>
          </div>
        </div>
        <p className="mt-4 flex items-center gap-1.5 text-xs text-[#9CA3AF]">
          <MapPin className="w-3.5 h-3.5" aria-hidden />
          Listings and filters work normally without the map.
        </p>
      </div>
    </div>
  );
}