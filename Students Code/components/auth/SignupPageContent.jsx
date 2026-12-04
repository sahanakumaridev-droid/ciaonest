"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  GraduationCap,
  Loader2,
  User,
  Mail,
  Phone,
  Lock,
  Tag,
  ArrowRight,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { studentSignUpSchema } from "@/lib/validation/auth.schema";
import {
  getSafeRedirectPath,
  getRedirectParam,
  appendRedirectParam,
} from "@/lib/auth/redirect";
import { useThrottledSubmit } from "@/hooks/useThrottledSubmit";
import { useUniversityFilterOptions } from "@/hooks/queries/useUniversityFilterOptions";
import AuthGlassShell from "@/components/auth/AuthGlassShell";
import AuthGlassInput from "@/components/auth/AuthGlassInput";
import AuthSocialButtons from "@/components/auth/AuthSocialButtons";

export default function SignupPageContent() {
  const { signUp, isAuthenticated, isHydrated } = useAuth();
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
    setValue,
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

  useEffect(() => {
    if (!isHydrated || !isAuthenticated) return;
    router.replace(getSafeRedirectPath(redirect));
  }, [isHydrated, isAuthenticated, redirect, router]);

  useEffect(() => {
    const ref = searchParams.get("ref")?.trim();
    if (ref) setValue("referralCode", ref, { shouldValidate: false });
  }, [searchParams, setValue]);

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
        router.push(getSafeRedirectPath(redirect));
      } else {
        toast.error(result.message ?? "Sign up failed");
      }
    }),
    500,
  );

  const loginHref = appendRedirectParam("/login", redirect);

  return (
    <AuthGlassShell
      size="wide"
      title="Create your account"
      subtitle="Find verified student housing near your campus."
    >
      <form onSubmit={onSubmit} className="flex flex-col gap-2.5" noValidate>
        <Controller
          name="fullName"
          control={control}
          render={({ field }) => (
            <AuthGlassInput
              id="signup-name"
              label="Full name"
              type="text"
              placeholder="Your full name"
              autoComplete="name"
              icon={<User className="h-4 w-4" />}
              error={errors.fullName?.message}
              {...field}
            />
          )}
        />

        <Controller
          name="email"
          control={control}
          render={({ field }) => (
            <AuthGlassInput
              id="signup-email"
              label="Email"
              type="email"
              placeholder="username@gmail.com"
              autoComplete="email"
              icon={<Mail className="h-4 w-4" />}
              error={errors.email?.message}
              {...field}
            />
          )}
        />

        <Controller
          name="phone"
          control={control}
          render={({ field }) => (
            <AuthGlassInput
              id="signup-phone"
              label="Phone"
              type="tel"
              placeholder="Phone (optional)"
              autoComplete="tel"
              icon={<Phone className="h-4 w-4" />}
              error={errors.phone?.message}
              {...field}
            />
          )}
        />

        <div className="flex flex-col gap-1.5">
          <label htmlFor="signup-university" className="text-[0.8125rem] font-medium text-white/90">
            University
          </label>
          <div className="relative">
            <GraduationCap className="pointer-events-none absolute left-3 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-[#A51C30]" />
            <Controller
              name="universityId"
              control={control}
              render={({ field }) => (
                <select
                  id="signup-university"
                  value={field.value ?? ""}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  disabled={universitiesLoading}
                  className={`w-full appearance-none rounded-lg border bg-white py-2.5 pl-10 pr-4 text-sm text-[#15314A] outline-none ${
                    errors.universityId ? "border-red-400" : "border-white/20 focus:border-[#A51C30]/50"
                  }`}
                >
                  <option value="">
                    {universitiesLoading ? "Loading universities…" : "University (optional)"}
                  </option>
                  {universities.map((u) => (
                    <option key={u.id} value={String(u.id)}>
                      {u.label}
                    </option>
                  ))}
                </select>
              )}
            />
          </div>
          {errors.universityId?.message && (
            <p className="text-[0.6875rem] text-red-200" role="alert">
              {errors.universityId.message}
            </p>
          )}
        </div>

        <Controller
          name="referralCode"
          control={control}
          render={({ field }) => (
            <AuthGlassInput
              id="signup-referral"
              label="Referral code"
              type="text"
              placeholder="Referral code (optional)"
              icon={<Tag className="h-4 w-4" />}
              error={errors.referralCode?.message}
              {...field}
            />
          )}
        />

        <div className="grid grid-cols-1 gap-3.5 min-[400px]:grid-cols-2">
          <Controller
            name="password"
            control={control}
            render={({ field }) => (
              <AuthGlassInput
                id="signup-password"
                label="Password"
                type="password"
                placeholder="Password"
                autoComplete="new-password"
                icon={<Lock className="h-4 w-4" />}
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
              <AuthGlassInput
                id="signup-confirm"
                label="Confirm"
                type="password"
                placeholder="Confirm password"
                autoComplete="new-password"
                icon={<Lock className="h-4 w-4" />}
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
          className="group relative mt-0.5 flex h-11 w-full items-center justify-center gap-2 overflow-hidden rounded-lg bg-gradient-to-r from-[#A51C30] via-[#C93A4E] to-[#A51C30] bg-[length:200%_100%] text-sm font-semibold text-white shadow-md shadow-[#A51C30]/30 transition-all hover:bg-right hover:shadow-lg hover:shadow-[#A51C30]/40 disabled:opacity-60"
        >
          <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
          {isSubmitting ? (
            <Loader2 className="relative h-5 w-5 animate-spin" />
          ) : (
            <>
              <span className="relative">Create Account</span>
              <ArrowRight className="relative h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </>
          )}
        </button>
      </form>

      <AuthSocialButtons />

      <p className="mt-4 text-center text-xs text-white/50">
        Already have an account?{" "}
        <Link href={loginHref} className="font-semibold text-[#ffb8c0] no-underline transition-colors hover:text-white hover:underline">
          Sign in
        </Link>
      </p>
    </AuthGlassShell>
  );
}
