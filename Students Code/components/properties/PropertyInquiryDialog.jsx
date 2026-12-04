"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion, AnimatePresence } from "framer-motion";
import { X, CalendarCheck, Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import { createBookingSchema } from "@/lib/validation/booking.schema";
import { useCreateBooking } from "@/hooks/mutations/useBookingMutations";
import { useThrottledSubmit } from "@/hooks/useThrottledSubmit";
import ErrorTraits from "@/lib/traits/error.traits";
import SiteModalPortal from "@/components/ui/SiteModalPortal";

/**
 * @param {{
 *   open: boolean,
 *   onClose: () => void,
 *   propertyId: number|string,
 *   propertyTitle?: string,
 *   propertyTitle?: string,
 *   onSuccess?: () => void,
 *   dialogTitle?: string,
 *   submitLabel?: string,
 * }} props
 */
export default function PropertyInquiryDialog({
  open,
  onClose,
  propertyId,
  propertyTitle,
  onSuccess,
  dialogTitle = "Send inquiry",
  submitLabel = "Send inquiry",
}) {
  const createBooking = useCreateBooking();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(createBookingSchema),
    defaultValues: { note: "", scheduledAt: "" },
    mode: "onChange",
  });

  const onSubmit = useThrottledSubmit(
    handleSubmit(async ({ note, scheduledAt }) => {
      try {
        await createBooking.mutateAsync({
          propertyId,
          note: note?.trim() || undefined,
          scheduledAt: scheduledAt ? new Date(scheduledAt).toISOString() : undefined,
        });
        toast.success("Inquiry sent", {
          description: "The landlord will be notified. Track status in your bookings.",
        });
        reset();
        onClose();
        onSuccess?.();
      } catch (error) {
        toast.error(ErrorTraits.normalize(error).message);
      }
    }),
    500,
  );

  const handleClose = () => {
    if (!isSubmitting && !createBooking.isPending) {
      reset();
      onClose();
    }
  };

  const busy = isSubmitting || createBooking.isPending;

  return (
    <SiteModalPortal open={open}>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="site-chrome-modal fixed inset-0 flex items-end sm:items-center justify-center p-4 bg-[#0A0F1A]/70 backdrop-blur-sm"
            onClick={handleClose}
          >
          <motion.div
            initial={{ y: 24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 24, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-white border border-[#15314A]/10 shadow-xl overflow-hidden"
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#15314A]/8">
              <div className="flex items-center gap-2">
                <CalendarCheck className="w-5 h-5 text-[#A51C30]" />
                <h2 className="text-lg font-bold text-[#15314A]">{dialogTitle}</h2>
              </div>
              <button
                type="button"
                onClick={handleClose}
                className="p-1.5 rounded-lg text-[#9CA3AF] hover:text-[#15314A]"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={onSubmit} className="p-5 space-y-4" noValidate>
              {propertyTitle && (
                <p className="text-sm text-[#6B7280]">
                  Property:{" "}
                  <span className="font-semibold text-[#15314A]">{propertyTitle}</span>
                </p>
              )}
              <div>
                <label
                  htmlFor="inquiry-note"
                  className="block text-xs font-semibold text-[#15314A] mb-2"
                >
                  Message to landlord
                </label>
                <textarea
                  id="inquiry-note"
                  rows={4}
                  placeholder="Move-in date, budget, questions about the room…"
                  className={`w-full rounded-xl border px-3 py-2.5 text-sm text-[#15314A] outline-none resize-y min-h-[96px] ${
                    errors.note
                      ? "border-red-400"
                      : "border-[#15314A]/15 focus:border-[#A51C30]/40"
                  }`}
                  {...register("note")}
                />
                {errors.note?.message && (
                  <p className="mt-1.5 text-xs text-red-600">{errors.note.message}</p>
                )}
              </div>
              <div>
                <label
                  htmlFor="inquiry-scheduled"
                  className="block text-xs font-semibold text-[#15314A] mb-2"
                >
                  Preferred viewing time (optional)
                </label>
                <input
                  id="inquiry-scheduled"
                  type="datetime-local"
                  className="w-full rounded-xl border border-[#15314A]/15 px-3 py-2.5 text-sm text-[#15314A] outline-none focus:border-[#A51C30]/40"
                  {...register("scheduledAt")}
                />
              </div>
              <button
                type="submit"
                disabled={busy}
                className="btn-primary w-full py-3 text-sm disabled:opacity-60 inline-flex justify-center gap-2"
              >
                {busy ? (
                  <Loader2 className="w-5 h-5 animate-spin relative z-10" />
                ) : (
                  <>
                    <Send className="w-4 h-4 relative z-10" />
                    <span className="relative z-10">{submitLabel}</span>
                  </>
                )}
              </button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
    </SiteModalPortal>
  );
}
