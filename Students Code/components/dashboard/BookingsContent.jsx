"use client";

import Image from "next/image";
import Link from "next/link";
import { CalendarCheck, MessageCircle, Loader2, ChevronLeft, ChevronRight } from "lucide-react";
import { toast } from "sonner";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import BookingsListSkeleton from "@/components/dashboard/BookingsListSkeleton";
import { useBookingsList } from "@/hooks/queries/useBookingsList";
import { useCancelBooking } from "@/hooks/mutations/useBookingMutations";
import { useAuth } from "@/context/AuthContext";
import ErrorTraits from "@/lib/traits/error.traits";

const STATUS_STYLES = {
  INQUIRY_SENT: "bg-blue-50 text-blue-800 border-blue-200",
  VIEWING_SCHEDULED: "bg-amber-50 text-amber-900 border-amber-200",
  VIEWING_COMPLETED: "bg-emerald-50 text-emerald-800 border-emerald-200",
  BOOKED: "bg-emerald-50 text-emerald-900 border-emerald-300",
  CANCELLED: "bg-gray-100 text-gray-600 border-gray-200",
};

export default function BookingsContent() {
  const { isAuthenticated } = useAuth();
  const cancelBooking = useCancelBooking();
  const {
    bookings,
    total,
    page,
    setPage,
    hasNextPage,
    hasPrevPage,
    isLoading,
    isFetching,
    isError,
  } = useBookingsList({ enabled: isAuthenticated });

  const handleCancel = async (bookingId) => {
    try {
      await cancelBooking.mutateAsync(bookingId);
      toast.success("Booking cancelled");
    } catch (error) {
      toast.error(ErrorTraits.normalize(error).message);
    }
  };

  return (
    <div className="space-y-6">
      <DashboardHeader
        title="Bookings & viewings"
        subtitle={
          total > 0
            ? `${total} ${total === 1 ? "request" : "requests"} with landlords`
            : "Track inquiries and scheduled visits"
        }
      />

      <p className="text-xs text-[#6B7280] bg-amber-50 border border-amber-200/60 rounded-xl px-4 py-3">
        Bookings are coordinated with landlords directly. CiaoNest helps you track status —
        payment and contracts are agreed off-platform unless stated otherwise.
      </p>

      {isError && (
        <p className="text-sm text-[#A51C30] font-medium">
          Could not load bookings. Check that the API is running and try again.
        </p>
      )}

      {isLoading ? (
        <BookingsListSkeleton />
      ) : bookings.length ? (
        <>
          <ul className="space-y-4">
            {bookings.map((bk) => {
              const property = bk.property;
              const pillClass =
                STATUS_STYLES[bk.statusRaw] ?? STATUS_STYLES.INQUIRY_SENT;
              return (
                <li
                  key={bk.id}
                  className="dashboard-card flex flex-col sm:flex-row gap-4 p-0 overflow-hidden"
                >
                  {property && (
                    <div className="relative w-full sm:w-36 h-32 sm:h-auto sm:min-h-[120px] shrink-0">
                      <Image
                        src={property.image}
                        alt=""
                        fill
                        className="object-cover"
                        sizes="144px"
                      />
                    </div>
                  )}
                  <div className="p-4 sm:p-5 flex-1 min-w-0">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <h3 className="font-semibold text-[#15314A] text-sm sm:text-base line-clamp-2">
                        {property?.title ?? `Property #${bk.propertyId}`}
                      </h3>
                      <span
                        className={`text-[10px] font-bold uppercase tracking-wide px-2.5 py-1 rounded-full border ${pillClass}`}
                      >
                        {bk.label}
                      </span>
                    </div>
                    {property?.location && (
                      <p className="mt-1 text-xs text-[#9CA3AF] truncate">
                        {property.location}
                      </p>
                    )}
                    <p className="mt-2 text-xs text-[#6B7280] flex items-center gap-1.5">
                      <CalendarCheck className="w-3.5 h-3.5 text-[#A51C30]" />
                      {bk.scheduledAt
                        ? bk.scheduledLabel
                        : `Submitted ${new Date(bk.createdAt).toLocaleDateString()}`}
                    </p>
                    {bk.note && (
                      <p className="mt-2 text-sm text-[#4B5563] line-clamp-3">{bk.note}</p>
                    )}
                    <div className="mt-4 flex flex-wrap gap-2 items-center">
                      {property?.id && (
                        <Link
                          href={`/dashboard/messages?propertyId=${property.id}`}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A51C30] hover:underline"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          Message landlord
                        </Link>
                      )}
                      {property?.slug && (
                        <Link
                          href={`/properties/${property.slug}`}
                          className="text-xs font-semibold text-[#15314A]/70 hover:text-[#15314A]"
                        >
                          View listing
                        </Link>
                      )}
                      {bk.canCancel && (
                        <button
                          type="button"
                          disabled={cancelBooking.isPending}
                          onClick={() => handleCancel(bk.id)}
                          className="text-xs font-semibold text-[#6B7280] hover:text-[#A51C30] disabled:opacity-50"
                        >
                          Cancel request
                        </button>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          {(hasPrevPage || hasNextPage) && (
            <div className="flex items-center justify-between gap-3 pt-2">
              <button
                type="button"
                disabled={!hasPrevPage || isFetching}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-[#15314A]/12 text-sm font-semibold text-[#15314A] disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
                Previous
              </button>
              <span className="text-xs text-[#6B7280]">
                Page {page}
                {isFetching ? " · updating…" : ""}
              </span>
              <button
                type="button"
                disabled={!hasNextPage || isFetching}
                onClick={() => setPage((p) => p + 1)}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-[#15314A]/12 text-sm font-semibold text-[#15314A] disabled:opacity-40"
              >
                Next
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="dashboard-card text-center py-14">
          <CalendarCheck className="w-12 h-12 text-[#A51C30]/30 mx-auto mb-4" />
          <h2 className="text-lg font-bold text-[#15314A]">No bookings yet</h2>
          <p className="mt-2 text-sm text-[#6B7280] max-w-sm mx-auto">
            Send an inquiry from any listing to start a booking or viewing request with the
            landlord.
          </p>
          <Link href="/properties" className="btn-primary inline-flex mt-6 px-6 py-3 text-sm">
            <span className="relative z-10">Browse properties</span>
          </Link>
        </div>
      )}
    </div>
  );
}
