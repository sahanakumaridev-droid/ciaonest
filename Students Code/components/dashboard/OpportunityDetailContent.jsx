"use client";

import Link from "next/link";
import {
  ArrowLeft,
  Download,
  ExternalLink,
  Heart,
  Loader2,
  Pin,
} from "lucide-react";
import { toast } from "sonner";
import RichTextContent from "@/components/properties/RichTextContent";
import { OPPORTUNITY_CATEGORY_LABELS } from "@/lib/mappers/opportunity.mapper";
import { useOpportunityDetail } from "@/hooks/queries/useOpportunities";
import {
  useToggleSaveOpportunity,
  useRecordOpportunityClick,
  useRecordOpportunityDownload,
} from "@/hooks/mutations/useOpportunityMutations";
import ErrorTraits from "@/lib/traits/error.traits";

/**
 * @param {{ id: string }} props
 */
export default function OpportunityDetailContent({ id }) {
  const { data: opp, isLoading, isError } = useOpportunityDetail(id);
  const saveMutation = useToggleSaveOpportunity();
  const clickMutation = useRecordOpportunityClick();
  const downloadMutation = useRecordOpportunityDownload();

  const handleExternalClick = async () => {
    if (!opp?.externalUrl) return;
    try {
      await clickMutation.mutateAsync(opp.id);
    } catch {
      // non-blocking analytics
    }
    window.open(opp.externalUrl, "_blank", "noopener,noreferrer");
  };

  const handleDownload = async () => {
    if (!opp?.attachmentUrl) return;
    try {
      await downloadMutation.mutateAsync(opp.id);
    } catch {
      // non-blocking
    }
    window.open(opp.attachmentUrl, "_blank", "noopener,noreferrer");
  };

  const handleSave = async () => {
    if (!opp) return;
    try {
      await saveMutation.mutateAsync({ id: opp.id, saved: Boolean(opp.saved) });
      toast.success(opp.saved ? "Removed from saved" : "Saved");
    } catch (error) {
      toast.error(ErrorTraits.normalize(error).message);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-[#A51C30]" />
      </div>
    );
  }

  if (isError || !opp) {
    return (
      <div className="dashboard-card text-center py-14">
        <p className="text-sm text-[#A51C30]">Opportunity not found.</p>
        <Link href="/dashboard/opportunities" className="text-sm text-[#15314A] font-medium mt-3 inline-block hover:underline">
          Back to opportunities
        </Link>
      </div>
    );
  }

  const categoryLabel = OPPORTUNITY_CATEGORY_LABELS[opp.category] ?? opp.category;

  return (
    <div className="space-y-6">
      <Link
        href="/dashboard/opportunities"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#6B7280] hover:text-[#15314A]"
      >
        <ArrowLeft className="w-4 h-4" />
        All opportunities
      </Link>

      <article className="dashboard-card">
        {opp.coverImageUrl && (
          <div
            className="h-48 -mx-5 -mt-5 sm:-mx-6 sm:-mt-6 mb-5 rounded-t-xl bg-cover bg-center"
            style={{ backgroundImage: `url(${opp.coverImageUrl})` }}
          />
        )}

        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#A51C30] bg-[#A51C30]/8 px-2 py-1 rounded-full">
                {categoryLabel}
              </span>
              {opp.isPinned && (
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-700">
                  <Pin className="w-3 h-3" /> Pinned
                </span>
              )}
            </div>
            <h1 className="text-xl font-bold text-[#15314A] mt-3">{opp.title}</h1>
            {opp.provider && (
              <p className="text-sm text-[#6B7280] mt-1">{opp.provider}</p>
            )}
            {(opp.city || opp.university) && (
              <p className="text-xs text-[#9CA3AF] mt-1">
                {[opp.university?.shortName ?? opp.university?.name, opp.city]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={handleSave}
            disabled={saveMutation.isPending}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#15314A]/12 text-sm font-medium text-[#15314A] hover:bg-[#15314A]/4"
          >
            <Heart className={`w-4 h-4 ${opp.saved ? "fill-[#A51C30] text-[#A51C30]" : ""}`} />
            {opp.saved ? "Saved" : "Save"}
          </button>
        </div>

        <p className="text-sm text-[#4B5563] mt-4 font-medium">{opp.summary}</p>

        <div className="mt-5 prose-sm max-w-none">
          <RichTextContent content={opp.description} className="text-[#4B5563]" />
        </div>

        {(opp.tags?.length ?? 0) > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-5">
            {opp.tags.map((tag) => (
              <span
                key={tag}
                className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#15314A]/6 text-[#6B7280]"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        <div className="flex flex-wrap gap-3 mt-6 pt-5 border-t border-[#15314A]/8">
          {opp.externalUrl && (
            <button
              type="button"
              onClick={handleExternalClick}
              className="btn-primary px-5 py-2.5 text-sm inline-flex items-center gap-2"
            >
              <ExternalLink className="w-4 h-4 relative z-10" />
              <span className="relative z-10">Open resource</span>
            </button>
          )}
          {opp.attachmentUrl && (
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#15314A]/12 text-sm font-semibold text-[#15314A] hover:bg-[#15314A]/4"
            >
              <Download className="w-4 h-4" />
              Download attachment
            </button>
          )}
        </div>
      </article>
    </div>
  );
}
