"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Star, Loader2, MessageSquare } from "lucide-react";
import { toast } from "sonner";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import ListPager from "@/components/ui/ListPager";
import { useMyReviews } from "@/hooks/queries/useReviews";
import { useCreateReview } from "@/hooks/mutations/useReviewMutations";
import { useSavedProperties } from "@/hooks/queries/useSavedProperties";
import ErrorTraits from "@/lib/traits/error.traits";

export default function ReviewsContent() {
  const { items: reviews, pagination, isLoading, isError } = useMyReviews();
  const { data: saved = [] } = useSavedProperties();
  const createMutation = useCreateReview();
  const [form, setForm] = useState({
    propertyId: "",
    overallRating: 5,
    body: "",
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.propertyId) {
      toast.error("Select a property to review");
      return;
    }
    if (form.body.trim().length < 10) {
      toast.error("Review must be at least 10 characters");
      return;
    }
    try {
      await createMutation.mutateAsync({
        propertyId: Number(form.propertyId),
        overallRating: form.overallRating,
        body: form.body.trim(),
      });
      toast.success("Review posted");
      setForm({ propertyId: "", overallRating: 5, body: "" });
    } catch (error) {
      toast.error(ErrorTraits.normalize(error).message);
    }
  };

  return (
    <div className="space-y-6">
      <DashboardHeader
        title="My reviews"
        subtitle="Share your experience after a stay or viewing"
      />

      <section className="dashboard-card">
        <h2 className="text-sm font-bold text-[#15314A] mb-4">Write a review</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="review-property" className="text-xs font-semibold text-[#6B7280]">
              Property
            </label>
            <select
              id="review-property"
              value={form.propertyId}
              onChange={(e) => setForm((f) => ({ ...f, propertyId: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-[#15314A]/12 px-4 py-3 text-sm bg-white outline-none focus:border-[#A51C30]/40 min-h-[48px]"
            >
              <option value="">Select from saved listings</option>
              {saved.map((p) => (
                <option key={p.id} value={String(p.id)}>
                  {p.title}
                </option>
              ))}
            </select>
            {!saved.length && (
              <p className="text-xs text-[#9CA3AF] mt-2">
                <Link href="/properties" className="text-[#A51C30] hover:underline">
                  Save a property
                </Link>{" "}
                before leaving a review.
              </p>
            )}
          </div>
          <div>
            <label htmlFor="review-rating" className="text-xs font-semibold text-[#6B7280]">
              Overall rating
            </label>
            <select
              id="review-rating"
              value={form.overallRating}
              onChange={(e) =>
                setForm((f) => ({ ...f, overallRating: Number(e.target.value) }))
              }
              className="mt-1 w-full rounded-xl border border-[#15314A]/12 px-4 py-3 text-sm bg-white outline-none focus:border-[#A51C30]/40 min-h-[48px]"
            >
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>
                  {n} star{n !== 1 ? "s" : ""}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="review-body" className="text-xs font-semibold text-[#6B7280]">
              Your review
            </label>
            <textarea
              id="review-body"
              rows={4}
              value={form.body}
              onChange={(e) => setForm((f) => ({ ...f, body: e.target.value }))}
              placeholder="Describe cleanliness, location, landlord communication…"
              className="mt-1 w-full rounded-xl border border-[#15314A]/12 px-4 py-3 text-sm outline-none focus:border-[#A51C30]/40"
            />
          </div>
          <button
            type="submit"
            disabled={createMutation.isPending || !saved.length}
            className="btn-primary px-6 py-3 text-sm disabled:opacity-60"
          >
            {createMutation.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <span className="relative z-10">Submit review</span>
            )}
          </button>
        </form>
      </section>

      <section className="dashboard-card p-0 overflow-hidden">
        <div className="px-5 py-4 border-b border-[#15314A]/8">
          <h2 className="text-sm font-bold text-[#15314A]">Your reviews</h2>
        </div>
        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-6 h-6 animate-spin text-[#A51C30]" />
          </div>
        ) : isError ? (
          <p className="p-6 text-sm text-[#A51C30]">Could not load reviews.</p>
        ) : reviews.length === 0 ? (
          <p className="p-8 text-center text-sm text-[#6B7280]">No reviews yet.</p>
        ) : (
          <ul>
            {reviews.map((r) => (
              <li
                key={r.id}
                className="flex gap-4 p-4 border-b border-[#15314A]/6 last:border-0"
              >
                <div className="relative w-14 h-14 rounded-lg overflow-hidden shrink-0">
                  <Image src={r.propertyImage} alt="" fill className="object-cover" sizes="56px" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold text-[#15314A]">{r.propertyTitle}</p>
                    <span className="text-[10px] font-bold uppercase text-[#6B7280]">
                      {r.statusLabel}
                    </span>
                  </div>
                  <p className="inline-flex items-center gap-0.5 text-xs text-amber-600 mt-1">
                    <Star className="w-3.5 h-3.5 fill-current" />
                    {r.overallRating}/5
                  </p>
                  <p className="text-sm text-[#4B5563] mt-2 line-clamp-3">{r.body}</p>
                  {r.landlordReply && (
                    <div className="mt-3 p-3 rounded-lg bg-[#FAFBFC] border border-[#15314A]/8">
                      <p className="text-[10px] font-bold text-[#6B7280] flex items-center gap-1">
                        <MessageSquare className="w-3 h-3" />
                        Landlord reply
                      </p>
                      <p className="text-xs text-[#15314A] mt-1">{r.landlordReply}</p>
                    </div>
                  )}
                  {r.propertySlug && (
                    <Link
                      href={`/properties/${r.propertySlug}`}
                      className="text-xs text-[#A51C30] font-medium mt-2 inline-block hover:underline"
                    >
                      View listing
                    </Link>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
        <ListPager
          page={pagination.page}
          totalPages={pagination.totalPages}
          total={pagination.total}
          onPageChange={pagination.setPage}
          suffix="reviews"
        />
      </section>
    </div>
  );
}
