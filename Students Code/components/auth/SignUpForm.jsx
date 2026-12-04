"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Mail,
  Lock,
  User,
  Phone,
  ArrowRight,
  Sparkles,
  GraduationCap,
  Tag,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { studentSignUpSchema } from "@/lib/validation/auth.schema";
import { getSafeRedirectPath, getRedirectParam } from "@/lib/auth/redirect";
import { useThrottledSubmit } from "@/hooks/useThrottledSubmit";
import { useUniversityFilterOptions } from "@/hooks/queries/useUniversityFilterOptions";
import AuthAnimatedInput from "@/components/auth/AuthAnimatedInput";

/**
 * @param {{ onSwitch: () => void, onClose?: () => void }} props
 */
export default function SignUpForm({ onSwitch, onClose }) {
  const { signUp } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = getRedirectParam(searchParams);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const { data: universities = [], isLoading: universitiesLoading } =
    useUniversityFilterOptions();

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(studentSignUpSchema),
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
      universityId: "",
      referralCode: "",
      password: "",
      confirmPassword: "",
    },
    mode: "onChange",
  });

  const onSubmit = useThrottledSubmit(
    handleSubmit(async (values) => {
      const result = await signUp({
        email: values.email,
        password: values.password,
        fullName: values.fullName,
        phone: values.phone,
        universityId: values.universityId || undefined,
        referralCodeUsed: values.referralCode || undefined,
      });
      if (result.success) {
        onClose?.();
        router.push(getSafeRedirectPath(redirect));
      } else {
        toast.error(result.message ?? "Sign up failed");
      }
    }),
    500,
  );

  const selectClass = (hasError) =>
    `w-full pl-11 pr-3 py-3.5 bg-white/[0.04] border rounded-xl text-white text-[14px] outline-none transition-all duration-300 focus:bg-white/[0.06] appearance-none ${
      hasError
        ? "border-red-500/50"
        : "border-white/[0.08] focus:border-[#A51C30]/40"
    }`;

  return (
    <motion.div
      initial={{ x: 40, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: 40, opacity: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-4"
    >
      <div className="text-center mb-2">
        <h3 className="text-xl sm:text-2xl font-bold text-white">Create Account</h3>
        <p className="text-white/35 text-sm mt-1">
          Join Pakistan&apos;s top student housing platform
        </p>
      </div>

      <form onSubmit={onSubmit} className="space-y-3.5" noValidate>
        <Controller
          name="fullName"
          control={control}
          render={({ field }) => (
            <AuthAnimatedInput
              icon={<User className="w-4 h-4" />}
              type="text"
              placeholder="Full name"
              autoComplete="name"
              error={errors.fullName?.message}
              {...field}
            />
          )}
        />

        <Controller
          name="email"
          control={control}
          render={({ field }) => (
            <AuthAnimatedInput
              icon={<Mail className="w-4 h-4" />}
              type="email"
              placeholder="Email address"
              autoComplete="email"
              error={errors.email?.message}
              {...field}
            />
          )}
        />

        <Controller
          name="phone"
          control={control}
          render={({ field }) => (
            <AuthAnimatedInput
              icon={<Phone className="w-4 h-4" />}
              type="tel"
              placeholder="Phone (optional)"
              autoComplete="tel"
              error={errors.phone?.message}
              {...field}
            />
          )}
        />

        <div className="space-y-1">
          <div className="relative">
            <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A51C30] pointer-events-none z-10">
              <GraduationCap className="w-4 h-4" />
            </div>
            <Controller
              name="universityId"
              control={control}
              render={({ field }) => (
                <select
                  id="universityId"
                  value={field.value ?? ""}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  disabled={universitiesLoading}
                  className={selectClass(!!errors.universityId)}
                  aria-invalid={Boolean(errors.universityId)}
                >
                  <option value="" className="bg-[#0F1923] text-white/60">
                    {universitiesLoading
                      ? "Loading universities…"
                      : "University (optional)"}
                  </option>
                  {universities.map((u) => (
                    <option
                      key={u.id}
                      value={String(u.id)}
                      className="bg-[#0F1923] text-white"
                    >
                      {u.label}
                    </option>
                  ))}
                </select>
              )}
            />
          </div>
          {errors.universityId?.message && (
            <p className="text-[11px] text-red-400 pl-1" role="alert">
              {errors.universityId.message}
            </p>
          )}
        </div>

        <Controller
          name="referralCode"
          control={control}
          render={({ field }) => (
            <AuthAnimatedInput
              icon={<Tag className="w-4 h-4" />}
              type="text"
              placeholder="Referral code (optional)"
              error={errors.referralCode?.message}
              {...field}
            />
          )}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Controller
            name="password"
            control={control}
            render={({ field }) => (
              <AuthAnimatedInput
                icon={<Lock className="w-4 h-4" />}
                type="password"
                placeholder="Password"
                autoComplete="new-password"
                showToggle
                isToggled={showPassword}
                onToggle={() => setShowPassword((v) => !v)}
                error={errors.password?.message}
                {...field}
              />
            )}
          />
          <Controller
            name="confirmPassword"
            control={control}
            render={({ field }) => (
              <AuthAnimatedInput
                icon={<Lock className="w-4 h-4" />}
                type="password"
                placeholder="Confirm"
                autoComplete="new-password"
                showToggle
                isToggled={showConfirm}
                onToggle={() => setShowConfirm((v) => !v)}
                error={errors.confirmPassword?.message}
                {...field}
              />
            )}
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="btn-primary w-full py-3.5 text-[14px] disabled:opacity-60"
        >
          <span className="btn-shimmer" />
          {isSubmitting ? (
            <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin relative z-10" />
          ) : (
            <>
              <Sparkles className="w-4 h-4 relative z-10" />
              <span className="relative z-10">Create Account</span>
              <ArrowRight className="w-4 h-4 relative z-10" />
            </>
          )}
        </button>
      </form>

      <p className="text-center text-[13px] text-white/30">
        Already have an account?{" "}
        <button
          type="button"
          onClick={onSwitch}
          className="text-[#C93A4E] hover:text-[#E85D75] font-semibold transition-colors duration-200"
        >
          Sign In
        </button>
      </p>
    </motion.div>
  );
}
