"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, User, Lock, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { studentSignInSchema } from "@/lib/validation/auth.schema";
import {
  getSafeRedirectPath,
  getRedirectParam,
  appendRedirectParam,
} from "@/lib/auth/redirect";
import { useThrottledSubmit } from "@/hooks/useThrottledSubmit";
import AuthGlassShell from "@/components/auth/AuthGlassShell";
import AuthGlassInput from "@/components/auth/AuthGlassInput";
import AuthSocialButtons from "@/components/auth/AuthSocialButtons";

export default function LoginPageContent() {
  const { login, isAuthenticated, isHydrated } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = getRedirectParam(searchParams);
  const [showPassword, setShowPassword] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(studentSignInSchema),
    defaultValues: { emailOrPhone: "", password: "", rememberMe: false },
    mode: "onChange",
  });

  useEffect(() => {
    if (!isHydrated || !isAuthenticated) return;
    router.replace(getSafeRedirectPath(redirect));
  }, [isHydrated, isAuthenticated, redirect, router]);

  const onSubmit = useThrottledSubmit(
    handleSubmit(async ({ emailOrPhone, password }) => {
      const result = await login({ emailOrPhone, password });
      if (result.success) {
        router.push(getSafeRedirectPath(redirect));
      } else {
        toast.error(result.message ?? "Sign in failed");
      }
    }),
    500,
  );

  const forgotHref = redirect
    ? `/forgot-password?redirect_url=${encodeURIComponent(getSafeRedirectPath(redirect))}`
    : "/forgot-password";

  const signupHref = appendRedirectParam("/signup", redirect);

  return (
    <AuthGlassShell
      title="Welcome back"
      subtitle="Save listings, message landlords, and manage bookings."
    >
      <form onSubmit={onSubmit} className="flex flex-col gap-3" noValidate>
        <Controller
          name="emailOrPhone"
          control={control}
          render={({ field }) => (
            <AuthGlassInput
              id="login-email-or-phone"
              label="Email or phone"
              type="text"
              placeholder="Email or phone number"
              autoComplete="username"
              icon={<User className="h-4 w-4" />}
              error={errors.emailOrPhone?.message}
              {...field}
            />
          )}
        />

        <Controller
          name="password"
          control={control}
          render={({ field }) => (
            <AuthGlassInput
              id="login-password"
              label="Password"
              type="password"
              placeholder="Password"
              autoComplete="current-password"
              icon={<Lock className="h-4 w-4" />}
              showToggle
              isToggled={showPassword}
              onToggle={() => setShowPassword((v) => !v)}
              error={errors.password?.message}
              {...field}
            />
          )}
        />

        <div className="flex flex-wrap items-center justify-between gap-2">
          <Controller
            name="rememberMe"
            control={control}
            render={({ field }) => (
              <label className="flex cursor-pointer items-center gap-2 text-[0.8125rem] text-white/75">
                <input
                  type="checkbox"
                  checked={Boolean(field.value)}
                  onChange={(e) => field.onChange(e.target.checked)}
                  className="h-3.5 w-3.5 accent-[#A51C30]"
                />
                <span>Remember me</span>
              </label>
            )}
          />
          <Link href={forgotHref} className="text-[0.8125rem] text-white/75 no-underline transition-colors hover:text-[#ffb8c0] hover:underline">
            Forgot password?
          </Link>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="group relative flex h-11 w-full items-center justify-center gap-2 overflow-hidden rounded-lg bg-gradient-to-r from-[#A51C30] via-[#C93A4E] to-[#A51C30] bg-[length:200%_100%] text-sm font-semibold text-white shadow-md shadow-[#A51C30]/30 transition-all hover:bg-right hover:shadow-lg hover:shadow-[#A51C30]/40 disabled:opacity-60"
        >
          <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
          {isSubmitting ? (
            <Loader2 className="relative h-5 w-5 animate-spin" />
          ) : (
            <>
              <span className="relative">Sign In</span>
              <ArrowRight className="relative h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </>
          )}
        </button>
      </form>

      <AuthSocialButtons />

      <p className="mt-4 text-center text-xs text-white/50">
        Don&apos;t have an account yet?{" "}
        <Link href={signupHref} className="font-semibold text-[#ffb8c0] no-underline transition-colors hover:text-white hover:underline">
          Register for free
        </Link>
      </p>
    </AuthGlassShell>
  );
}
