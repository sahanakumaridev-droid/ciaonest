"use client";

import { useState, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Mail,
  Phone,
  Send,
  CheckCircle2,
  User,
  MessageSquare,
  ShieldCheck,
  Clock,
  Sparkles,
  Loader2,
  Tag,
} from "lucide-react";
import { FormField } from "@/components/ui/FormField";
import FormInput from "@/components/ui/FormInput";
import {
  contactFormFields,
  validateContactField,
  validateContactForm,
} from "@/lib/validations/contactSchema";
import { COMPANY } from "@/lib/company";
import siteInquiriesService from "@/lib/api/services/siteInquiries.service";
import ErrorTraits from "@/lib/traits/error.traits";
import { toast } from "sonner";

const INITIAL = {
  name: "",
  email: "",
  phone: "",
  subject: "",
  message: "",
};

const INQUIRY_TOPICS = [
  { id: "general", label: "General inquiry" },
  { id: "property", label: "Property & listings" },
  { id: "account", label: "Account support" },
  { id: "partnership", label: "Partnership" },
  { id: "referral", label: "Referral program" },
  { id: "other", label: "Other" },
];

const sidebarItems = [
  {
    icon: ShieldCheck,
    title: "Verified platform",
    text: "Trusted by students across Pakistan.",
  },
  {
    icon: Clock,
    title: "Quick response",
    text: "We reply within 1–2 business days.",
  },
  {
    icon: Sparkles,
    title: "All inquiries welcome",
    text: "Listings, accounts, referrals & more.",
  },
];

const REQUIRED_FIELDS = ["name", "email", "subject", "message"];

export default function ContactForm() {
  const [form, setForm] = useState(INITIAL);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [topicId, setTopicId] = useState("");
  const [customTopic, setCustomTopic] = useState(false);

  const showError = (field) => Boolean(touched[field] && errors[field]);
  const fieldValid = (field) =>
    Boolean(touched[field] && !errors[field] && String(form[field] ?? "").trim());

  const runFieldValidation = useCallback((field, values) => {
    const message = validateContactField(field, values);
    setErrors((prev) => {
      const next = { ...prev };
      if (message) next[field] = message;
      else delete next[field];
      return next;
    });
    return !message;
  }, []);

  const updateForm = (name, value) => {
    const next = { ...form, [name]: value };
    setForm(next);
    if (touched[name]) runFieldValidation(name, next);
    return next;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    updateForm(name, value);
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    runFieldValidation(name, { ...form, [name]: value });
  };

  const selectTopic = (topic) => {
    setTopicId(topic.id);
    const isOther = topic.id === "other";
    setCustomTopic(isOther);
    const subject = isOther ? "" : topic.label;
    const next = { ...form, subject };
    setForm(next);
    setTouched((prev) => ({ ...prev, subject: true }));
    runFieldValidation("subject", next);
  };

  const completion = useMemo(() => {
    let done = 0;
    for (const field of REQUIRED_FIELDS) {
      const val = String(form[field] ?? "").trim();
      if (val && !validateContactField(field, form)) done += 1;
    }
    return Math.round((done / REQUIRED_FIELDS.length) * 100);
  }, [form]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const allTouched = contactFormFields.reduce(
      (acc, key) => ({ ...acc, [key]: true }),
      {}
    );
    setTouched(allTouched);

    if (!topicId) {
      setErrors((prev) => ({
        ...prev,
        subject: "Please select a topic above",
      }));
      return;
    }

    const { success, errors: formErrors } = validateContactForm(form);
    if (!success) {
      setErrors(formErrors);
      const firstInvalid = contactFormFields.find((f) => formErrors[f]);
      document.getElementById(`contact-${firstInvalid}`)?.focus();
      return;
    }

    setLoading(true);
    siteInquiriesService
      .submitSiteInquiry({
        type: "CONTACT",
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone?.trim() || null,
        subject: form.subject.trim(),
        message: form.message.trim(),
      })
      .then(() => {
        setSubmitted(true);
        setForm(INITIAL);
        setErrors({});
        setTouched({});
        setTopicId("");
        setCustomTopic(false);
      })
      .catch((err) => {
        toast.error(ErrorTraits.normalize(err).message);
      })
      .finally(() => setLoading(false));
  };

  const messageLength = form.message.length;
  const messageMax = 2000;
  const messageProgress = Math.min((messageLength / messageMax) * 100, 100);

  if (submitted) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl sm:rounded-3xl border border-[#15314A]/10 bg-white shadow-[0_16px_56px_rgba(21,49,74,0.12)] overflow-hidden"
      >
        <div className="h-1.5 bg-gradient-to-r from-[#A51C30] via-[#C93A4E] to-[#15314A]" />
        <div className="text-center py-14 sm:py-16 px-6">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 280, damping: 20 }}
            className="w-[4.5rem] h-[4.5rem] rounded-2xl bg-gradient-to-br from-[#A51C30] to-[#C93A4E] flex items-center justify-center mx-auto mb-6 shadow-xl shadow-[#A51C30]/30"
          >
            <CheckCircle2 className="w-9 h-9 text-white" />
          </motion.div>
          <h3 className="text-2xl sm:text-3xl font-bold text-[#15314A]">
            Message sent!
          </h3>
          <p className="mt-3 text-sm sm:text-base text-[#6B7280] max-w-md mx-auto leading-relaxed">
            Thank you for reaching out. Our team will review your message and
            respond within 1–2 business days.
          </p>
          <button
            type="button"
            onClick={() => setSubmitted(false)}
            className="btn-primary mt-8 px-8 py-3 text-sm"
          >
            <span className="relative z-10">Send another message</span>
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="rounded-2xl sm:rounded-3xl border border-[#15314A]/10 bg-white shadow-[0_16px_56px_rgba(21,49,74,0.12)] overflow-x-clip">
      <div className="h-1.5 rounded-t-2xl sm:rounded-t-3xl bg-gradient-to-r from-[#A51C30] via-[#C93A4E] to-[#15314A]" />

      {/* Completion bar */}
      <div className="px-6 sm:px-8 pt-5 pb-0 lg:hidden">
        <div className="flex items-center justify-between text-[11px] text-[#6B7280] mb-1.5">
          <span>Form progress</span>
          <span className="font-semibold text-[#15314A]">{completion}%</span>
        </div>
        <div className="h-1.5 rounded-full bg-[#15314A]/8 overflow-hidden">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-[#A51C30] to-[#C93A4E]"
            animate={{ width: `${completion}%` }}
            transition={{ duration: 0.35, ease: "easeOut" }}
          />
        </div>
      </div>

      <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.45fr)] items-start">
        {/* Sidebar */}
        <div className="lg:sticky lg:top-24 lg:self-start bg-gradient-to-br from-[#15314A] via-[#1A3F5C] to-[#1E4A6E] p-6 sm:p-8 lg:p-10 text-white relative overflow-hidden border-b lg:border-b-0 lg:border-r border-white/5">
          <div className="absolute -top-16 -right-16 w-52 h-52 bg-[#A51C30]/25 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-40 h-40 bg-[#C93A4E]/10 rounded-full blur-2xl pointer-events-none" />

          <div className="relative z-10">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#C93A4E] mb-2">
              Contact form
            </p>
            <h3 className="text-xl sm:text-2xl font-bold leading-snug">
              Tell us what you need
            </h3>
            <p className="mt-2 text-sm text-white/60 leading-relaxed">
              We route every message to the right team member.
            </p>

            

            <ul className="mt-8 space-y-4 hidden sm:block">
              {sidebarItems.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.title} className="flex gap-3">
                    <div className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center shrink-0 border border-white/5">
                      <Icon className="w-4 h-4 text-[#C93A4E]" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold">{item.title}</p>
                      <p className="text-xs text-white/55 mt-0.5 leading-relaxed">
                        {item.text}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>

            {/* Desktop progress */}
            <div className="mt-8 hidden lg:block">
              <div className="flex items-center justify-between text-[11px] text-white/50 mb-2">
                <span>Completion</span>
                <span className="font-semibold text-white/90">{completion}%</span>
              </div>
              <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-[#A51C30] to-[#C93A4E]"
                  animate={{ width: `${completion}%` }}
                  transition={{ duration: 0.35 }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} noValidate className="p-6 sm:p-8 lg:p-10">
          {/* Topic */}
          <fieldset className="mb-7">
            <legend className="text-xs font-semibold text-[#15314A] tracking-wide mb-3">
              What is this about? <span className="text-[#A51C30]">*</span>
            </legend>
            <div className="flex flex-wrap gap-2">
              {INQUIRY_TOPICS.map((topic) => {
                const active = topicId === topic.id;
                return (
                  <button
                    key={topic.id}
                    type="button"
                    onClick={() => selectTopic(topic)}
                    className={`
                      px-3.5 py-2 rounded-full text-xs sm:text-sm font-medium border transition-all duration-200
                      ${
                        active
                          ? "bg-[#A51C30] border-[#A51C30] text-white shadow-md shadow-[#A51C30]/25"
                          : "bg-[#FAFBFC] border-[#15314A]/12 text-[#4B5563] hover:border-[#A51C30]/35 hover:text-[#15314A]"
                      }
                    `}
                  >
                    {topic.label}
                  </button>
                );
              })}
            </div>
            <AnimatePresence>
              {showError("subject") && errors.subject && (
                <motion.p
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="mt-2 text-xs text-red-600"
                  role="alert"
                >
                  {errors.subject}
                </motion.p>
              )}
            </AnimatePresence>
          </fieldset>

          <div className="space-y-5">
            <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#9CA3AF] pb-1 border-b border-[#15314A]/8">
              Your details
            </p>

            <div className="grid sm:grid-cols-2 gap-5">
              <FormField
                id="contact-name"
                label="Full name"
                required
                error={errors.name}
                showError={showError("name")}
              >
                <FormInput
                  id="contact-name"
                  name="name"
                  icon={User}
                  value={form.name}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  placeholder="Your full name"
                  autoComplete="name"
                  showError={showError("name")}
                  isValid={fieldValid("name")}
                />
              </FormField>

              <FormField
                id="contact-phone"
                label="Phone"
                error={errors.phone}
                showError={showError("phone")}
                hint="Optional — include country code"
              >
                <FormInput
                  id="contact-phone"
                  name="phone"
                  type="tel"
                  icon={Phone}
                  value={form.phone}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  placeholder="+92 329 3444576"
                  autoComplete="tel"
                  showError={showError("phone")}
                  isValid={fieldValid("phone")}
                />
              </FormField>
            </div>

            <FormField
              id="contact-email"
              label="Email address"
              required
              error={errors.email}
              showError={showError("email")}
            >
              <FormInput
                id="contact-email"
                name="email"
                type="email"
                icon={Mail}
                value={form.email}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="you@email.com"
                autoComplete="email"
                showError={showError("email")}
                isValid={fieldValid("email")}
              />
            </FormField>

            {customTopic && (
              <FormField
                id="contact-subject"
                label="Subject"
                required
                error={errors.subject}
                showError={showError("subject")}
                hint="Describe your inquiry in a few words"
              >
                <FormInput
                  id="contact-subject"
                  name="subject"
                  icon={Tag}
                  value={form.subject}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  placeholder="Briefly describe your inquiry"
                  showError={showError("subject")}
                  isValid={fieldValid("subject")}
                />
              </FormField>
            )}

            <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#9CA3AF] pt-2 pb-1 border-b border-[#15314A]/8">
              Your message
            </p>

            <FormField
              id="contact-message"
              label="Message"
              required
              error={errors.message}
              showError={showError("message")}
            >
              <FormInput
                id="contact-message"
                name="message"
                icon={MessageSquare}
                value={form.message}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="Share as much detail as you can — property name, university, dates, etc."
                multiline
                rows={5}
                showError={showError("message")}
                isValid={fieldValid("message")}
              />
              <div className="mt-2 space-y-1">
                <div className="h-1 rounded-full bg-[#15314A]/8 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      messageLength > messageMax
                        ? "bg-red-500"
                        : "bg-gradient-to-r from-[#15314A]/40 to-[#A51C30]"
                    }`}
                    style={{ width: `${messageProgress}%` }}
                  />
                </div>
                <div className="flex justify-between text-[11px] tabular-nums">
                  <span className="text-[#9CA3AF]">Minimum 10 characters</span>
                  <span
                    className={
                      messageLength > messageMax
                        ? "text-red-600 font-medium"
                        : "text-[#9CA3AF]"
                    }
                  >
                    {messageLength} / {messageMax}
                  </span>
                </div>
              </div>
            </FormField>
          </div>

          <AnimatePresence>
            {Object.keys(errors).length > 0 &&
              Object.keys(touched).length >= REQUIRED_FIELDS.length && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-5 flex items-start gap-2 text-xs text-red-700 bg-red-50 border border-red-100 rounded-xl px-4 py-3"
                  role="alert"
                >
                  <span>
                    Please fix the highlighted fields before submitting.
                  </span>
                </motion.div>
              )}
          </AnimatePresence>

          <div className="mt-8 pt-6 border-t border-[#15314A]/8 flex flex-col sm:flex-row sm:items-center gap-4">
            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full sm:w-auto min-w-[200px] py-3.5 disabled:opacity-60"
            >
              <span className="btn-shimmer" />
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 relative z-10 animate-spin" />
                  <span className="relative z-10">Sending…</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4 relative z-10" />
                  <span className="relative z-10">Send message</span>
                </>
              )}
            </button>
            <p className="text-[11px] text-[#9CA3AF] leading-relaxed sm:max-w-[240px]">
              By submitting, you agree we may contact you about this inquiry.
              We never share your details with third parties.
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
