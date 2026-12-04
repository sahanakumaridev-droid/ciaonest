"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  User,
  Mail,
  Phone,
  FileText,
  CheckCircle2,
  ArrowRight,
  GraduationCap,
} from "lucide-react";
import ResponsiveModal from "@/components/ui/ResponsiveModal";
import siteInquiriesService from "@/lib/api/services/siteInquiries.service";
import ErrorTraits from "@/lib/traits/error.traits";
import { toast } from "sonner";

const USER_TYPES = [
  { value: "student", label: "Student" },
  { value: "hostel_owner", label: "Hostel Owner" },
  { value: "hotel_owner", label: "Hotel Owner" },
  { value: "college", label: "College" },
  { value: "university_staff", label: "University Staff" },
  { value: "property_agent", label: "Property Agent" },
  { value: "other", label: "Other" },
];

const fieldClass =
  "w-full rounded-xl border border-white/[0.1] bg-white/[0.05] px-4 py-3 text-sm text-white placeholder:text-white/40 outline-none transition-colors focus:border-[#A51C30]/50 focus:bg-white/[0.07]";

const labelClass = "block text-xs font-medium text-white/70 mb-1.5";

export default function ApplyModal({
  isOpen,
  onClose,
  programTitle = "CiaoNest Program",
  defaultUserType = "",
}) {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    userType: defaultUserType,
    fullName: "",
    email: "",
    phone: "",
    details: "",
  });

  useEffect(() => {
    if (isOpen) {
      setSubmitted(false);
      setForm({
        userType: defaultUserType,
        fullName: "",
        email: "",
        phone: "",
        details: "",
      });
    }
  }, [isOpen, defaultUserType]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    const details = form.details.trim();
    const message = [
      `Program: ${programTitle}`,
      `User type: ${form.userType}`,
      details,
    ].join("\n");

    siteInquiriesService
      .submitSiteInquiry({
        type: "PROGRAM_APPLICATION",
        name: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone?.trim() || null,
        programTitle,
        userType: form.userType,
        message,
      })
      .then(() => setSubmitted(true))
      .catch((err) => {
        toast.error(ErrorTraits.normalize(err).message);
      })
      .finally(() => setLoading(false));
  };

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="max-w-lg"
      ariaLabel={`Apply for ${programTitle}`}
    >
      <div className="p-5 sm:p-6 pt-12 sm:pt-14">
        {!submitted ? (
          <>
            <div className="flex items-start gap-3 mb-6">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#A51C30] to-[#C93A4E] flex items-center justify-center shrink-0">
                <GraduationCap className="w-5 h-5 text-white" />
              </div>
              <div className="min-w-0 pr-6">
                <h2 className="text-lg sm:text-xl font-bold text-white leading-tight">
                  Apply — {programTitle}
                </h2>
                <p className="mt-1 text-sm text-white/55 leading-relaxed">
                  Tell us a bit about yourself. Our team will review your
                  application and contact you shortly.
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="userType" className={labelClass}>
                  User type <span className="text-[#C93A4E]">*</span>
                </label>
                <select
                  id="userType"
                  name="userType"
                  required
                  value={form.userType}
                  onChange={handleChange}
                  className={`${fieldClass} appearance-none cursor-pointer`}
                >
                  <option value="" disabled className="bg-[#15314A]">
                    Select your role
                  </option>
                  {USER_TYPES.map((type) => (
                    <option
                      key={type.value}
                      value={type.value}
                      className="bg-[#15314A]"
                    >
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="fullName" className={labelClass}>
                    Full name <span className="text-[#C93A4E]">*</span>
                  </label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/35" />
                    <input
                      id="fullName"
                      name="fullName"
                      type="text"
                      required
                      value={form.fullName}
                      onChange={handleChange}
                      placeholder="Your name"
                      className={`${fieldClass} pl-10`}
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="phone" className={labelClass}>
                    Phone number
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/35" />
                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      value={form.phone}
                      onChange={handleChange}
                      placeholder="+92 3XX XXXXXXX"
                      className={`${fieldClass} pl-10`}
                    />
                  </div>
                </div>
              </div>

              <div>
                <label htmlFor="email" className={labelClass}>
                  Email address <span className="text-[#C93A4E]">*</span>
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/35" />
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    value={form.email}
                    onChange={handleChange}
                    placeholder="you@university.edu.pk"
                    className={`${fieldClass} pl-10`}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="details" className={labelClass}>
                  Additional details <span className="text-[#C93A4E]">*</span>
                </label>
                <div className="relative">
                  <FileText className="absolute left-3.5 top-3.5 w-4 h-4 text-white/35" />
                  <textarea
                    id="details"
                    name="details"
                    required
                    rows={4}
                    value={form.details}
                    onChange={handleChange}
                    placeholder="Tell us about your property, university, referral, or what you're looking for…"
                    className={`${fieldClass} pl-10 resize-y min-h-[100px] max-h-[200px]`}
                  />
                </div>
              </div>

              <p className="text-xs text-white/40 leading-relaxed">
                By submitting, you agree that CiaoNest may contact you via email
                or phone regarding this application. We typically respond within
                2–3 business days.
              </p>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full py-3.5 disabled:opacity-60"
              >
                <span className="btn-shimmer" />
                {loading ? (
                  <span className="relative z-10">Submitting…</span>
                ) : (
                  <>
                    <span className="relative z-10">Submit application</span>
                    <ArrowRight className="w-4 h-4 relative z-10" />
                  </>
                )}
              </button>
            </form>
          </>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-6 sm:py-8"
          >
            <div className="w-16 h-16 rounded-full bg-[#A51C30]/20 flex items-center justify-center mx-auto mb-5">
              <CheckCircle2 className="w-8 h-8 text-[#C93A4E]" />
            </div>
            <h2 className="text-xl font-bold text-white">Application received!</h2>
            <p className="mt-3 text-sm text-white/60 max-w-sm mx-auto leading-relaxed">
              Thank you for applying to <strong className="text-white">{programTitle}</strong>.
              Our team will review your details and contact you soon.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="btn-primary mt-8 px-8 py-3"
            >
              <span className="relative z-10">Done</span>
            </button>
          </motion.div>
        )}
      </div>
    </ResponsiveModal>
  );
}
