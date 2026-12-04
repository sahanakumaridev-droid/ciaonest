"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion, AnimatePresence } from "framer-motion";
import { X, Flag, Loader2 } from "lucide-react";
import { toast } from "sonner";
import propertiesService from "@/lib/api/services/properties.service";
import ErrorTraits from "@/lib/traits/error.traits";
import { useThrottledSubmit } from "@/hooks/useThrottledSubmit";
import SiteModalPortal from "@/components/ui/SiteModalPortal";

const reportSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(3, "Please describe the issue (at least 3 characters)")
    .max(500, "Reason is too long"),
});

/**
 * @param {{
 *   open: boolean,
 *   onClose: () => void,
 *   propertyId: number|string,
 *   propertyTitle?: string,
 * }} props
 */
export default function PropertyReportDialog({
  open,
  onClose,
  propertyId,
  propertyTitle,
}) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(reportSchema),
    defaultValues: { reason: "" },
    mode: "onChange",
  });

  const onSubmit = useThrottledSubmit(
    handleSubmit(async ({ reason }) => {
      try {
        const data = await propertiesService.reportProperty(propertyId, { reason });
        toast.success(data?.message ?? "Report submitted. Our team will review it.");
        reset();
        onClose();
      } catch (error) {
        toast.error(ErrorTraits.normalize(error).message);
      }
    }),
    500,
  );

  const handleClose = () => {
    if (!isSubmitting) {
      reset();
      onClose();
    }
  };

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
                <Flag className="w-5 h-5 text-[#A51C30]" />
                <h2 className="text-lg font-bold text-[#15314A]">Report listing</h2>
              </div>
              <button
                type="button"
                onClick={handleClose}
                className="p-1.5 rounded-lg text-[#9CA3AF] hover:text-[#15314A] hover:bg-[#15314A]/5"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={onSubmit} className="p-5 space-y-4" noValidate>
              {propertyTitle && (
                <p className="text-sm text-[#6B7280]">
                  Reporting: <span className="font-semibold text-[#15314A]">{propertyTitle}</span>
                </p>
              )}
              <div>
                <label
                  htmlFor="report-reason"
                  className="block text-xs font-semibold text-[#15314A] mb-2"
                >
                  Reason <span className="text-[#A51C30]">*</span>
                </label>
                <textarea
                  id="report-reason"
                  rows={4}
                  placeholder="e.g. Misleading photos, wrong rent, safety concern…"
                  className={`w-full rounded-xl border px-3 py-2.5 text-sm text-[#15314A] outline-none resize-y min-h-[100px] ${
                    errors.reason
                      ? "border-red-400 focus:border-red-400"
                      : "border-[#15314A]/15 focus:border-[#A51C30]/40"
                  }`}
                  {...register("reason")}
                />
                {errors.reason?.message && (
                  <p className="mt-1.5 text-xs text-red-600">{errors.reason.message}</p>
                )}
              </div>
              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-primary w-full py-3 text-sm disabled:opacity-60"
              >
                {isSubmitting ? (
                  <Loader2 className="w-5 h-5 animate-spin relative z-10" />
                ) : (
                  <span className="relative z-10">Submit report</span>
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
