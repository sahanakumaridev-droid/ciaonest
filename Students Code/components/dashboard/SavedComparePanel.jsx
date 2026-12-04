"use client";

import { useMemo } from "react";
import { useStudentData } from "@/context/StudentDataContext";
import { X, GitCompare } from "lucide-react";

const facilityKeys = ["WiFi", "Mess", "AC", "Security", "Parking"];

export default function SavedComparePanel() {
  const { data, savedProperties, toggleCompare } = useStudentData();
  const ids = data?.comparePropertyIds ?? [];

  const properties = useMemo(
    () =>
      ids
        .map((id) => savedProperties.find((p) => p.id === id))
        .filter(Boolean),
    [ids, savedProperties],
  );

  if (!properties.length) return null;

  return (
    <section className="dashboard-card border-[#A51C30]/20">
      <div className="flex items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <GitCompare className="w-5 h-5 text-[#A51C30]" />
          <h2 className="text-lg font-bold text-[#15314A] font-heading">
            Compare ({properties.length}/3)
          </h2>
        </div>
        <p className="text-xs text-[#6B7280] hidden sm:block">
          Select up to 3 saved listings
        </p>
      </div>
      <div className="overflow-x-auto -mx-1 px-1">
        <table className="w-full min-w-[520px] text-sm">
          <thead>
            <tr className="text-left text-[#9CA3AF] text-xs uppercase tracking-wider">
              <th className="pb-3 pr-3 font-semibold">Feature</th>
              {properties.map((p) => (
                <th
                  key={p.id}
                  className="pb-3 pr-3 font-semibold text-[#15314A] max-w-[140px]"
                >
                  <div className="flex items-start justify-between gap-1">
                    <span className="line-clamp-2 normal-case">{p.title}</span>
                    <button
                      type="button"
                      onClick={() => toggleCompare(p.id)}
                      className="shrink-0 p-0.5 text-[#9CA3AF] hover:text-[#A51C30]"
                      aria-label="Remove from compare"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="text-[#4B5563]">
            <tr className="border-t border-[#15314A]/8">
              <td className="py-2.5 pr-3 font-medium text-[#15314A]">Rent</td>
              {properties.map((p) => (
                <td key={p.id} className="py-2.5 pr-3 font-semibold text-[#A51C30]">
                  PKR {p.rent.toLocaleString()}
                </td>
              ))}
            </tr>
            <tr className="border-t border-[#15314A]/8">
              <td className="py-2.5 pr-3 font-medium text-[#15314A]">Location</td>
              {properties.map((p) => (
                <td key={p.id} className="py-2.5 pr-3 text-xs">
                  {p.location}
                </td>
              ))}
            </tr>
            <tr className="border-t border-[#15314A]/8">
              <td className="py-2.5 pr-3 font-medium text-[#15314A]">Rating</td>
              {properties.map((p) => (
                <td key={p.id} className="py-2.5 pr-3">
                  {p.rating} ({p.reviews})
                </td>
              ))}
            </tr>
            <tr className="border-t border-[#15314A]/8">
              <td className="py-2.5 pr-3 font-medium text-[#15314A]">Room type</td>
              {properties.map((p) => (
                <td key={p.id} className="py-2.5 pr-3 capitalize">
                  {p.roomType}
                </td>
              ))}
            </tr>
            {facilityKeys.map((f) => (
              <tr key={f} className="border-t border-[#15314A]/8">
                <td className="py-2.5 pr-3 font-medium text-[#15314A]">{f}</td>
                {properties.map((p) => (
                  <td key={p.id} className="py-2.5 pr-3">
                    {p.facilities.includes(f) ? "✓" : "—"}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
