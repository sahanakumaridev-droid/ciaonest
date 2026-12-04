"use client";

import { useState } from "react";
import { Star, Loader2, MessageSquare, PenLine } from "lucide-react";
import { toast } from "sonner";
import { usePropertyReviews } from "@/hooks/queries/usePropertyReviews";
import { useCreateReview } from "@/hooks/mutations/useReviewMutations";
import ErrorTraits from "@/lib/traits/error.traits";

function formatReviewDate(value) {
  if (!value) return "";
  try {
    return new Date(value).toLocaleDateString("en-PK", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return "";
  }
}

function StarRating({ value, onChange }) {
  return (
    <div className="property-detail-reviews__stars" role="group" aria-label="Rating">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(n)}
          className={`property-detail-reviews__star${n <= value ? " property-detail-reviews__star--active" : ""}`}
          aria-label={`${n} star${n !== 1 ? "s" : ""}`}
        >
          <Star className="w-4 h-4" />
        </button>
      ))}
    </div>
  );
}

/**
 * @param {{
 *   propertyId: number|string,
 *   propertyTitle?: string,
 *   rating?: number,
 *   reviewCount?: number,
 *   isAuthenticated?: boolean,
 *   onSignIn?: () => void,
 * }} props
 */
export default function PropertyDetailReviews({
  propertyId,
  propertyTitle,
  rating = 0,
  reviewCount = 0,
  isAuthenticated = false,
  onSignIn,
}) {
  const { data: reviews = [], isLoading, isError } = usePropertyReviews(propertyId);
  const createMutation = useCreateReview();
  const [formOpen, setFormOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({ overallRating: 5, body: "" });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.body.trim().length < 10) {
      toast.error("Review must be at least 10 characters");
      return;
    }
    try {
      await createMutation.mutateAsync({
        propertyId: Number(propertyId),
        overallRating: form.overallRating,
        body: form.body.trim(),
      });
      toast.success("Review posted");
      setForm({ overallRating: 5, body: "" });
      setFormOpen(false);
      setSubmitted(true);
    } catch (error) {
      const message = ErrorTraits.normalize(error).message;
      toast.error(message);
      if (message.toLowerCase().includes("already reviewed")) {
        setSubmitted(true);
        setFormOpen(false);
      }
    }
  };

  const displayCount = Math.max(reviews.length, reviewCount);
  const displayRating = reviews.length
    ? reviews.reduce((sum, r) => sum + r.overallRating, 0) / reviews.length
    : rating;

  const renderHeaderAction = () => {
    if (submitted) return null;

    if (formOpen) {
      return (
        <button
          type="button"
          onClick={() => setFormOpen(false)}
          className="property-detail-reviews__header-btn property-detail-reviews__header-btn--muted"
        >
          Cancel
        </button>
      );
    }

    if (isAuthenticated) {
      return (
        <button
          type="button"
          onClick={() => setFormOpen(true)}
          className="property-detail-reviews__header-btn"
        >
          <PenLine className="w-4 h-4" />
          Post a review
        </button>
      );
    }

    return (
      <button
        type="button"
        onClick={onSignIn}
        className="property-detail-reviews__header-btn"
      >
        <PenLine className="w-4 h-4" />
        Post a review
      </button>
    );
  };

  return (
    <section className="property-detail-card property-detail-reviews">
      <div className="property-detail-reviews__header">
        <div className="property-detail-reviews__header-main">
          <h2 className="property-detail-section-title property-detail-reviews__title">
            Student reviews
          </h2>
          {displayCount > 0 && (
            <div className="property-detail-reviews__summary">
              <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
              <span className="property-detail-reviews__score">
                {Number(displayRating).toFixed(1)}
              </span>
              <span className="property-detail-reviews__count">
                ({displayCount} review{displayCount !== 1 ? "s" : ""})
              </span>
            </div>
          )}
        </div>
        <div className="property-detail-reviews__header-action">
          {renderHeaderAction()}
        </div>
      </div>

      {formOpen && (
        <form onSubmit={handleSubmit} className="property-detail-reviews__form">
          <div>
            <span className="property-detail-reviews__label">Overall rating</span>
            <StarRating
              value={form.overallRating}
              onChange={(n) => setForm((f) => ({ ...f, overallRating: n }))}
            />
          </div>
          <div>
            <label htmlFor="property-review-body" className="property-detail-reviews__label">
              Your experience
            </label>
            <textarea
              id="property-review-body"
              rows={4}
              value={form.body}
              onChange={(e) => setForm((f) => ({ ...f, body: e.target.value }))}
              placeholder="Describe cleanliness, location, landlord communication…"
              className="property-detail-reviews__textarea"
            />
          </div>
          <button
            type="submit"
            disabled={createMutation.isPending}
            className="btn-primary px-5 py-2.5 text-sm disabled:opacity-60"
          >
            {createMutation.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <span className="relative z-10">Submit review</span>
            )}
          </button>
        </form>
      )}

      {isLoading ? (
        <div className="property-detail-reviews__loading">
          <Loader2 className="w-5 h-5 animate-spin text-[#A51C30]" />
        </div>
      ) : isError ? (
        <p className="text-sm text-[#A51C30]">Could not load reviews.</p>
      ) : reviews.length === 0 ? (
        <p className="text-sm text-[#9CA3AF]">No reviews yet. Be the first to share your experience.</p>
      ) : (
        <ul className="property-detail-reviews__list">
          {reviews.map((review) => (
            <li key={review.id} className="property-detail-reviews__item">
              <div className="property-detail-reviews__item-head">
                <span className="property-detail-reviews__avatar" aria-hidden>
                  {review.authorInitial}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="property-detail-reviews__author">{review.authorName}</p>
                  <p className="property-detail-reviews__date">
                    {formatReviewDate(review.createdAt)}
                  </p>
                </div>
                <div className="property-detail-reviews__item-rating">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  {review.overallRating}/5
                </div>
              </div>
              <p className="property-detail-reviews__body">{review.body}</p>
              {review.landlordReply && (
                <div className="property-detail-reviews__reply">
                  <p className="property-detail-reviews__reply-label">
                    <MessageSquare className="w-3.5 h-3.5" />
                    Landlord reply
                  </p>
                  <p className="property-detail-reviews__reply-body">{review.landlordReply}</p>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
