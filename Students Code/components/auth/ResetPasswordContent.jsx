"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, KeyRound, Lock } from "lucide-react";
import { toast } from "sonner";
import authService from "@/lib/api/services/auth.service";
import { resetPasswordSchema } from "@/lib/validation/auth.schema";
import { useThrottledSubmit } from "@/hooks/useThrottledSubmit";
import ErrorTraits from "@/lib/traits/error.traits";
import AuthStandaloneShell from "@/components/auth/AuthStandaloneShell";
import AuthAnimatedInput from "@/components/auth/AuthAnimatedInput";

export default function ResetPasswordContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get("token") ?? "";
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: "", confirmPassword: "" },
    mode: "onChange",
  });

  const onSubmit = useThrottledSubmit(
    handleSubmit(async ({ password }) => {
      if (!token) {
        toast.error(
          "Missing reset token. Request a new link from the sign-in page.",
        );
        return;
      }
      try {
        const data = await authService.resetPassword({ token, password });
        toast.success(data.message ?? "Password updated");
        router.replace("/?auth=signin");
      } catch (error) {
        toast.error(ErrorTraits.normalize(error).message);
      }
    }),
    500,
  );

  if (!token) {
    return (
      <AuthStandaloneShell
        title="Invalid reset link"
        subtitle="This link is missing a token. Request a new password reset email."
        backHref="/forgot-password"
        backLabel="Request new link"
      >
        <div className="text-center space-y-4">
          <div className="w-12 h-12 rounded-xl bg-red-500/10 flex items-center justify-center mx-auto">
            <KeyRound className="w-6 h-6 text-red-400" />
          </div>
          <Link
            href="/forgot-password"
            className="btn-primary w-full py-3.5 text-[14px] inline-flex justify-center gap-2"
          >
            Forgot password
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </AuthStandaloneShell>
    );
  }

  return (
    <AuthStandaloneShell
      title="Set new password"
      subtitle="Choose a strong password for your student account."
      backHref="/forgot-password"
      backLabel="Request new link"
    >
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <Controller
          name="password"
          control={control}
          render={({ field }) => (
            <AuthAnimatedInput
              icon={<Lock className="w-4 h-4" />}
              type="password"
              placeholder="New password"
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
              placeholder="Confirm password"
              autoComplete="new-password"
              showToggle
              isToggled={showConfirm}
              onToggle={() => setShowConfirm((v) => !v)}
              error={errors.confirmPassword?.message}
              {...field}
            />
          )}
        />
        <button
          type="submit"
          disabled={isSubmitting}
          className="btn-primary w-full py-3.5 text-[14px] disabled:opacity-60"
        >
          {isSubmitting ? (
            <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <>
              <span>Update password</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>
    </AuthStandaloneShell>
  );
}
